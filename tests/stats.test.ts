import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { computeStats } from "../lib/stats.ts"
import { computePopularity } from "../lib/utils.ts"

describe("computeStats", () => {
  it("returns safe defaults when idea list is empty", () => {
    const result = computeStats([])
    assert.deepEqual(result, {
      total: 0,
      mostCommonCategory: "N/A",
      averageDifficulty: 0,
      totalVotes: 0,
      mostPopularIdea: "N/A",
    })
  })

  it("aggregates category frequency, average difficulty, votes, and top idea", () => {
    const result = computeStats([
      { category: "AI", difficulty: 3, votes: 12, title: "Code Audit AI" },
      { category: "AI", difficulty: 4, votes: 25, title: "Voice Tutor" },
      { category: "Fintech", difficulty: 2, votes: 8, title: "UPI Ledger" },
    ])

    assert.equal(result.total, 3)
    assert.equal(result.mostCommonCategory, "AI")
    assert.equal(result.averageDifficulty, 3)
    assert.equal(result.totalVotes, 45)
    assert.equal(result.mostPopularIdea, "Voice Tutor")
  })
})

describe("computePopularity", () => {
  it("weights votes and market potential positively and difficulty negatively", () => {
    const highPotential = computePopularity(10, "Very High", 2)
    const lowPotential = computePopularity(10, "Low", 4)
    assert.ok(highPotential > lowPotential)
    assert.equal(highPotential, 36)
    assert.equal(lowPotential, 17)
  })
})
