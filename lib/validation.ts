import { z } from "zod"
import { CATEGORIES, MARKET_POTENTIALS } from "./utils"

export const createIdeaSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(120),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(2000),
  problemStatement: z.string().trim().min(10, "Problem statement must be at least 10 characters").max(2000),
  category: z.enum(CATEGORIES as [string, ...string[]]),
  difficulty: z.coerce.number().int().min(1).max(5),
  marketPotential: z.enum(MARKET_POTENTIALS as [string, ...string[]]),
})

export const ideaIdSchema = z.string().trim().min(1, "ID is required").max(64)

export const voteSchema = z.object({
  ideaId: ideaIdSchema,
  type: z.enum(["upvote", "downvote"]).default("upvote"),
})

export const commentSchema = z.object({
  ideaId: ideaIdSchema,
  content: z.string().trim().min(1, "Comment cannot be empty").max(2000),
})
