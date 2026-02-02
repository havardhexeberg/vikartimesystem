import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "SCHOOL_ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const {
      schoolId,
      title,
      description,
      subject,
      grade,
      date,
      startTime,
      endTime,
      requirements,
      hourlyRate,
      totalPay,
    } = body

    // Verify the user has access to this school
    const schoolAdmin = await prisma.schoolAdmin.findFirst({
      where: {
        userId: session.user.id,
        schoolId: schoolId,
      },
    })

    if (!schoolAdmin) {
      return NextResponse.json(
        { error: "Du har ikke tilgang til denne skolen" },
        { status: 403 }
      )
    }

    // Create position
    const position = await prisma.position.create({
      data: {
        schoolId,
        title,
        description,
        subject,
        grade,
        date: new Date(date),
        startTime,
        endTime,
        requirements,
        hourlyRate: hourlyRate ? parseFloat(hourlyRate) : null,
        totalPay: totalPay ? parseFloat(totalPay) : null,
        status: "OPEN",
        createdById: session.user.id,
        publishedAt: new Date(),
      },
    })

    // TODO: Send notifications to matching vikars

    return NextResponse.json(
      { success: true, position },
      { status: 201 }
    )
  } catch (error) {
    console.error("Position creation error:", error)
    return NextResponse.json(
      { error: "Feil ved opprettelse av vikaroppdrag" },
      { status: 500 }
    )
  }
}
