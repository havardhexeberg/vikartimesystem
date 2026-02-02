import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PUT(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session || session.user.role !== "VIKAR") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { name, phone, bio, address, postalCode, city, maxRadius, stillingskode } = body

    // Update user info
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name,
        phone,
      },
    })

    // Update vikar profile
    const vikarProfile = await prisma.vikarProfile.update({
      where: { userId: session.user.id },
      data: {
        bio,
        address,
        postalCode,
        city,
        maxRadius: parseInt(maxRadius),
        stillingskode: stillingskode || null,
      },
    })

    return NextResponse.json({ success: true, profile: vikarProfile })
  } catch (error) {
    console.error("Profile update error:", error)
    return NextResponse.json(
      { error: "Feil ved oppdatering av profil" },
      { status: 500 }
    )
  }
}
