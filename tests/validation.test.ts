import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { createIdeaSchema, ideaIdSchema } from "../lib/validation"

describe("API validation schemas", () => {
  it("accepts a valid startup idea payload", () => {
    const parsed = createIdeaSchema.safeParse({
      title: "Automated Accessibility Auditor",
      description: "Scans web apps in CI pipelines and reports WCAG AA violations with diffs.",
      problemStatement: "Teams ship broken keyboard navigation and contrast bugs into production.",
      category: "Developer Tools",
      difficulty: "3",
      marketPotential: "High",
    })
    assert.equal(parsed.success, true)
    if (parsed.success) {
      assert.equal(parsed.data.difficulty, 3)
    }
  })

  it("rejects out-of-range difficulty, short title, and invalid category", () => {
    const parsed = createIdeaSchema.safeParse({
      title: "Hi",
      description: "Too short",
      problemStatement: "Short",
      category: "UnknownCategory",
      difficulty: 99,
      marketPotential: "Extreme",
    })
    assert.equal(parsed.success, false)
  })

  it("rejects blank idea IDs", () => {
    assert.equal(ideaIdSchema.safeParse("   ").success, false)
    assert.equal(ideaIdSchema.safeParse("clxyz123").success, true)
  })
})
