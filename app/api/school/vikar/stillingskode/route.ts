import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "SCHOOL_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { vikarId, stillingskode } = body

    if (!vikarId) {
      return NextResponse.json(
        { error: "Vikar ID er påkrevd" },
        { status: 400 }
      )
    }

    // Get the school admin's school
    const schoolAdmin = session.user.schoolAdmins?.[0]
    if (!schoolAdmin) {
      return NextResponse.json(
        { error: "Ingen skole tilknyttet denne brukeren" },
        { status: 403 }
      )
    }

    const schoolId = schoolAdmin.school.id

    // Verify that this vikar has booked positions at this school
    const booking = await prisma.booking.findFirst({
      where: {
        vikarId: vikarId,
        position: {
          schoolId: schoolId,
        },
      },
    })

    if (!booking) {
      return NextResponse.json(
        { error: "Denne vikaren har ikke jobbet ved din skole" },
        { status: 403 }
      )
    }

    // Update the vikar's stillingskode
    const updatedVikar = await prisma.vikarProfile.update({
      where: { id: vikarId },
      data: {
        stillingskode: stillingskode || null,
      },
    })

    return NextResponse.json({ success: true, vikar: updatedVikar })
  } catch (error) {
    console.error("Stillingskode update error:", error)
    return NextResponse.json(
      { error: "Feil ved oppdatering av stillingskode" },
      { status: 500 }
    )
  }
}
