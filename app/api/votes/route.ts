import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { DEFAULT_USER_ID, DEFAULT_USERNAME } from "@/lib/utils"
import { ideaIdSchema, voteSchema } from "@/lib/validation"

async function ensureUser() {
  await prisma.user.upsert({
    where: { id: DEFAULT_USER_ID },
    update: {},
    create: { id: DEFAULT_USER_ID, username: DEFAULT_USERNAME, avatar: "" },
  })
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = voteSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid vote payload.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { ideaId, type: voteType } = parsed.data
    await ensureUser()

    const idea = await prisma.idea.findUnique({ where: { id: ideaId }, select: { id: true } })
    if (!idea) {
      return NextResponse.json({ error: "Idea not found." }, { status: 404 })
    }

    const outcome = await prisma.$transaction(async (tx) => {
      const existing = await tx.vote.findUnique({
        where: { userId_ideaId: { userId: DEFAULT_USER_ID, ideaId } },
      })

      if (existing) {
        if (existing.type === voteType) {
          await tx.vote.delete({ where: { id: existing.id } })
          await tx.idea.update({
            where: { id: ideaId },
            data: { votes: { increment: voteType === "upvote" ? -1 : 1 } },
          })
          return { voted: null, status: 200 }
        }
        await tx.vote.update({ where: { id: existing.id }, data: { type: voteType } })
        await tx.idea.update({
          where: { id: ideaId },
          data: { votes: { increment: voteType === "upvote" ? 2 : -2 } },
        })
        return { voted: voteType, status: 200 }
      }

      await tx.vote.create({ data: { userId: DEFAULT_USER_ID, ideaId, type: voteType } })
      await tx.idea.update({
        where: { id: ideaId },
        data: { votes: { increment: voteType === "upvote" ? 1 : -1 } },
      })
      return { voted: voteType, status: 201 }
    })

    return NextResponse.json({ voted: outcome.voted }, { status: outcome.status })
  } catch {
    return NextResponse.json({ error: "Unable to process vote." }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const parsedId = ideaIdSchema.safeParse(searchParams.get("ideaId"))

  if (!parsedId.success) {
    return NextResponse.json({ error: "ideaId is required." }, { status: 400 })
  }

  const vote = await prisma.vote.findUnique({
    where: { userId_ideaId: { userId: DEFAULT_USER_ID, ideaId: parsedId.data } },
  })

  return NextResponse.json({ voted: vote?.type || null })
}
