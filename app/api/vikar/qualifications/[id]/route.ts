import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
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

    // Verify the qualification belongs to this vikar
    const qualification = await prisma.qualification.findUnique({
      where: { id: params.id },
    })

    if (!qualification || qualification.vikarId !== vikarProfile.id) {
      return NextResponse.json(
        { error: "Qualification not found" },
        { status: 404 }
      )
    }

    await prisma.qualification.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Qualification deletion error:", error)
    return NextResponse.json(
      { error: "Feil ved sletting av kvalifikasjon" },
      { status: 500 }
    )
  }
}
