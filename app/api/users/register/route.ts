import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import bcrypt from "bcrypt"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const {
      email,
      password,
      name,
      phone,
      userType,
      schoolName,
      schoolAddress,
      schoolPostalCode,
      schoolCity,
    } = body

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: "En bruker med denne e-postadressen eksisterer allerede" },
        { status: 400 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user based on type
    if (userType === "vikar") {
      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          phone,
          role: "VIKAR",
          vikarProfile: {
            create: {
              isVerified: false,
              isActive: true,
            },
          },
        },
        include: {
          vikarProfile: true,
        },
      })

      return NextResponse.json(
        { message: "Vikar-konto opprettet", userId: user.id },
        { status: 201 }
      )
    } else if (userType === "school") {
      // Create school first
      const school = await prisma.school.create({
        data: {
          name: schoolName,
          address: schoolAddress,
          postalCode: schoolPostalCode,
          city: schoolCity,
        },
      })

      // Create user and link to school
      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          phone,
          role: "SCHOOL_ADMIN",
          schoolAdmins: {
            create: {
              schoolId: school.id,
              role: "owner",
            },
          },
        },
        include: {
          schoolAdmins: {
            include: {
              school: true,
            },
          },
        },
      })

      return NextResponse.json(
        { message: "Skolekonto opprettet", userId: user.id },
        { status: 201 }
      )
    } else {
      return NextResponse.json(
        { error: "Ugyldig brukertype" },
        { status: 400 }
      )
    }
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json(
      { error: "Noe gikk galt under registreringen" },
      { status: 500 }
    )
  }
}
