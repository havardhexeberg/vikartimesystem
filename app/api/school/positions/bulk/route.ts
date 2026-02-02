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
    const { schoolId, periods, commonData } = body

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

    // Create all positions
    const positions = await prisma.position.createMany({
      data: periods.map((period: any) => ({
        schoolId,
        title: period.title,
        description: commonData.description || null,
        subject: period.subject,
        grade: commonData.grade || null,
        date: new Date(commonData.date),
        startTime: period.startTime,
        endTime: period.endTime,
        requirements: commonData.requirements || null,
        status: "OPEN",
        createdById: session.user.id,
        publishedAt: new Date(),
      })),
    })

    return NextResponse.json(
      {
        success: true,
        count: positions.count,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Bulk position creation error:", error)
    return NextResponse.json(
      { error: "Feil ved opprettelse av vikaroppdrag" },
      { status: 500 }
    )
  }
}
