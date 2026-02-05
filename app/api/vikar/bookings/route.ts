import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "VIKAR") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const vikarProfile = await prisma.vikarProfile.findUnique({
      where: { userId: session.user.id },
    })

    if (!vikarProfile) {
      return NextResponse.json(
        { error: "Vikar profile not found" },
        { status: 404 }
      )
    }

    const body = await request.json()
    const { positionId } = body

    // Check if position exists and is available
    const position = await prisma.position.findUnique({
      where: { id: positionId },
      include: {
        school: {
          include: {
            admins: true,
          },
        },
      },
    })

    if (!position) {
      return NextResponse.json(
        { error: "Oppdrag ikke funnet" },
        { status: 404 }
      )
    }

    if (position.status !== "OPEN") {
      return NextResponse.json(
        { error: "Dette oppdraget er allerede booket eller ikke lenger tilgjengelig" },
        { status: 400 }
      )
    }

    if (position.date < new Date()) {
      return NextResponse.json(
        { error: "Dette oppdraget har utgått" },
        { status: 400 }
      )
    }

    // CRITICAL: First-come-first-served logic
    // Use a transaction to ensure atomicity
    const result = await prisma.$transaction(async (tx) => {
      // Double-check the position is still available within the transaction
      const currentPosition = await tx.position.findUnique({
        where: { id: positionId },
      })

      if (!currentPosition || currentPosition.status !== "OPEN") {
        throw new Error("Dette oppdraget er allerede booket av noen andre")
      }

      // Create the booking
      const booking = await tx.booking.create({
        data: {
          positionId,
          vikarId: vikarProfile.id,
          status: "CONFIRMED",
          confirmedAt: new Date(),
        },
      })

      // Update the position status to BOOKED
      await tx.position.update({
        where: { id: positionId },
        data: { status: "BOOKED" },
      })

      // Update vikar's total bookings
      await tx.vikarProfile.update({
        where: { id: vikarProfile.id },
        data: {
          totalBookings: {
            increment: 1,
          },
        },
      })

      return booking
    })

    // Send notification to school admins about the booking
    const schoolAdminNotifications = position.school.admins.map((admin) => ({
      userId: admin.userId,
      type: "BOOKING_RECEIVED",
      title: "Ny booking mottatt",
      message: `En vikar har booket oppdraget "${position.title}" den ${position.date.toLocaleDateString("nb-NO")}.`,
      link: `/school/positions/${position.id}`,
    }))

    // Send confirmation notification to vikar
    const vikarNotification = {
      userId: session.user.id,
      type: "BOOKING_CONFIRMED",
      title: "Booking bekreftet",
      message: `Du har booket oppdraget "${position.title}" hos ${position.school.name} den ${position.date.toLocaleDateString("nb-NO")}.`,
      link: `/vikar/bookings`,
    }

    // Create all notifications
    await prisma.notification.createMany({
      data: [...schoolAdminNotifications, vikarNotification],
    })

    return NextResponse.json(
      { success: true, booking: result },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Booking error:", error)

    if (error.message.includes("allerede booket")) {
      return NextResponse.json(
        { error: error.message },
        { status: 409 } // Conflict
      )
    }

    return NextResponse.json(
      { error: "Feil ved booking av oppdrag" },
      { status: 500 }
    )
  }
}
