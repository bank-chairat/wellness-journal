import assert from "node:assert/strict"
import test from "node:test"
import { NAMES } from "../src/feelings.js"
import { CRISIS, promptsFor, readEntry, reply } from "../src/reader.js"
import { sample } from "../src/sample.js"

test("finds the feeling and the topic", () => {
  assert.deepEqual(readEntry("I'm so nervous about my exam"), { feeling: "anxious", about: "exams" })
  assert.deepEqual(readEntry("Hit a new bench record, so proud"), { feeling: "proud", about: "the gym" })
})
test("only uses feelings that have a flower", () => {
  for (const e of sample()) assert.ok(NAMES.includes(e.feeling), e.text)
})
test("notices when someone may be in danger", () => {
  for (const t of ["I want to die", "I feel suicidal", "thinking about self-harm", "I don't want to be here anymore"]) assert.ok(CRISIS.test(t), t)
  for (const t of ["This exam is killing me", "I died laughing"]) assert.ok(!CRISIS.test(t), t)
})
test("a reply quotes a real entry", () => {
  const all = sample(), r = reply("Nervous about my exam", all, 0)
  assert.ok(all.find((e) => e.id === r.id).text.startsWith(r.quote))
})
test("works with an empty journal", () => {
  assert.ok(reply("I'm sad", [], 0).text)
  assert.equal(promptsFor("").length, 3)
})
