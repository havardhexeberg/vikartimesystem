import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/conversations/[id]/messages - Retrieve all messages in a conversation
export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const conversationId = params.id

    // Verify that the user is a participant in this conversation
    const participant = await prisma.conversationParticipant.findFirst({
      where: {
        conversationId,
        userId: session.user.id,
      },
    })

    if (!participant) {
      return NextResponse.json(
        { error: "Du har ikke tilgang til denne samtalen" },
        { status: 403 }
      )
    }

    // Get messages with pagination support
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get("limit") || "50")
    const offset = parseInt(searchParams.get("offset") || "0")

    const messages = await prisma.message.findMany({
      where: {
        conversationId,
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            image: true,
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
      skip: offset,
      take: limit,
    })

    // Update lastReadAt for the current user
    await prisma.conversationParticipant.update({
      where: {
        id: participant.id,
      },
      data: {
        lastReadAt: new Date(),
      },
    })

    return NextResponse.json({
      success: true,
      messages,
    })
  } catch (error: any) {
    console.error("Get messages error:", error)
    return NextResponse.json(
      { error: "Feil ved henting av meldinger" },
      { status: 500 }
    )
  }
}

// POST /api/conversations/[id]/messages - Send a message in a conversation
export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const conversationId = params.id

    // Verify that the user is a participant in this conversation
    const participant = await prisma.conversationParticipant.findFirst({
      where: {
        conversationId,
        userId: session.user.id,
      },
    })

    if (!participant) {
      return NextResponse.json(
        { error: "Du har ikke tilgang til denne samtalen" },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { content, attachmentUrl } = body

    if (!content || content.trim().length === 0) {
      return NextResponse.json(
        { error: "Melding kan ikke være tom" },
        { status: 400 }
      )
    }

    // Create the message and update conversation's lastMessageAt in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const message = await tx.message.create({
        data: {
          conversationId,
          senderId: session.user.id,
          content: content.trim(),
          attachmentUrl,
        },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
              image: true,
            },
          },
        },
      })

      // Update conversation's lastMessageAt
      await tx.conversation.update({
        where: {
          id: conversationId,
        },
        data: {
          lastMessageAt: message.createdAt,
        },
      })

      // Update sender's lastReadAt
      await tx.conversationParticipant.update({
        where: {
          id: participant.id,
        },
        data: {
          lastReadAt: message.createdAt,
        },
      })

      return message
    })

    return NextResponse.json(
      {
        success: true,
        message: result,
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Send message error:", error)
    return NextResponse.json(
      { error: "Feil ved sending av melding" },
      { status: 500 }
    )
  }
}
