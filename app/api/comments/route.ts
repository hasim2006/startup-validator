import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { DEFAULT_USER_ID, DEFAULT_USERNAME } from "@/lib/utils"
import { commentSchema, ideaIdSchema } from "@/lib/validation"

async function ensureUser() {
  await prisma.user.upsert({
    where: { id: DEFAULT_USER_ID },
    update: {},
    create: { id: DEFAULT_USER_ID, username: DEFAULT_USERNAME, avatar: "" },
  })
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const parsedId = ideaIdSchema.safeParse(searchParams.get("ideaId"))

  if (!parsedId.success) {
    return NextResponse.json({ error: "ideaId is required." }, { status: 400 })
  }

  const comments = await prisma.comment.findMany({
    where: { ideaId: parsedId.data },
    include: { user: { select: { username: true, avatar: true } } },
    orderBy: { createdAt: "desc" },
  })

  return NextResponse.json(comments)
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = commentSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid comment payload.", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const { ideaId, content } = parsed.data
    const idea = await prisma.idea.findUnique({ where: { id: ideaId }, select: { id: true } })
    if (!idea) {
      return NextResponse.json({ error: "Idea not found." }, { status: 404 })
    }

    await ensureUser()
    const comment = await prisma.comment.create({
      data: {
        ideaId,
        userId: DEFAULT_USER_ID,
        content,
      },
      include: { user: { select: { username: true, avatar: true } } },
    })

    return NextResponse.json(comment, { status: 201 })
  } catch {
    return NextResponse.json({ error: "Unable to create comment." }, { status: 500 })
  }
}
