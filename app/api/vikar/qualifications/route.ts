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
    const { subject, level, institution, yearObtained } = body

    const qualification = await prisma.qualification.create({
      data: {
        vikarId: vikarProfile.id,
        subject,
        level,
        institution,
        yearObtained: yearObtained ? parseInt(yearObtained) : null,
      },
    })

    return NextResponse.json({ success: true, qualification }, { status: 201 })
  } catch (error) {
    console.error("Qualification creation error:", error)
    return NextResponse.json(
      { error: "Feil ved lagring av kvalifikasjon" },
      { status: 500 }
    )
  }
}
