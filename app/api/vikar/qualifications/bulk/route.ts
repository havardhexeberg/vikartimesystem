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
    const { subjects } = body

    if (!Array.isArray(subjects)) {
      return NextResponse.json(
        { error: "Subjects must be an array" },
        { status: 400 }
      )
    }

    // Delete all existing qualifications
    await prisma.qualification.deleteMany({
      where: { vikarId: vikarProfile.id },
    })

    // Create new qualifications
    const qualifications = await prisma.qualification.createMany({
      data: subjects.map((subject) => ({
        vikarId: vikarProfile.id,
        subject,
        level: "Grunnskole", // Default level
      })),
    })

    return NextResponse.json({ success: true, qualifications }, { status: 200 })
  } catch (error) {
    console.error("Bulk qualification update error:", error)
    return NextResponse.json(
      { error: "Feil ved oppdatering av fagkompetanse" },
      { status: 500 }
    )
  }
}
