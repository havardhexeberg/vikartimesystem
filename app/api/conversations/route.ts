import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

// GET /api/conversations - Retrieve all conversations for the current user
export async function GET() {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Find all conversations where the user is a participant
    const conversations = await prisma.conversation.findMany({
      where: {
        participants: {
          some: {
            userId: session.user.id,
          },
        },
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
                image: true,
              },
            },
          },
        },
        messages: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1, // Get the last message for preview
          include: {
            sender: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
        },
      },
      orderBy: {
        lastMessageAt: "desc",
      },
    })

    // Transform the data to include unread count for each conversation
    const conversationsWithMetadata = await Promise.all(
      conversations.map(async (conversation) => {
        const currentUserParticipant = conversation.participants.find(
          (p) => p.userId === session.user.id
        )

        // Count unread messages
        const unreadCount = await prisma.message.count({
          where: {
            conversationId: conversation.id,
            createdAt: {
              gt: currentUserParticipant?.lastReadAt || new Date(0),
            },
            senderId: {
              not: session.user.id,
            },
          },
        })

        return {
          ...conversation,
          unreadCount,
        }
      })
    )

    return NextResponse.json({
      success: true,
      conversations: conversationsWithMetadata,
    })
  } catch (error: any) {
    console.error("Get conversations error:", error)
    return NextResponse.json(
      { error: "Feil ved henting av samtaler" },
      { status: 500 }
    )
  }
}

// POST /api/conversations - Create a new conversation
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { participantIds, bookingId, positionId } = body

    // Validate that participantIds includes at least one other user
    if (!participantIds || !Array.isArray(participantIds) || participantIds.length === 0) {
      return NextResponse.json(
        { error: "Minst én deltaker må oppgis" },
        { status: 400 }
      )
    }

    // Ensure the current user is included in participants
    const allParticipantIds = Array.from(
      new Set([session.user.id, ...participantIds])
    )

    // Check if a conversation with these exact participants already exists
    const existingConversation = await prisma.conversation.findFirst({
      where: {
        AND: [
          {
            participants: {
              every: {
                userId: {
                  in: allParticipantIds,
                },
              },
            },
          },
          {
            participants: {
              none: {
                userId: {
                  notIn: allParticipantIds,
                },
              },
            },
          },
        ],
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
                image: true,
              },
            },
          },
        },
      },
    })

    if (existingConversation) {
      return NextResponse.json({
        success: true,
        conversation: existingConversation,
        existed: true,
      })
    }

    // Create new conversation with participants
    const conversation = await prisma.conversation.create({
      data: {
        bookingId,
        positionId,
        participants: {
          create: allParticipantIds.map((userId) => ({
            userId,
          })),
        },
      },
      include: {
        participants: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
                image: true,
              },
            },
          },
        },
      },
    })

    return NextResponse.json(
      {
        success: true,
        conversation,
        existed: false,
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error("Create conversation error:", error)
    return NextResponse.json(
      { error: "Feil ved opprettelse av samtale" },
      { status: 500 }
    )
  }
}
