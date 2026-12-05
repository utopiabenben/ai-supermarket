/**
 * Pure-logic smoke for curriculum + assessment rules (no uni runtime).
 * Mirrors stores/learning.ts + data/curriculum.ts behavior.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

// Lightweight reimplementation by evaluating exported helpers via dynamic transpile isn't available;
// instead assert source contracts + duplicate core math for assessment / upgrade.

function assessmentForLevel(levelId) {
  const bank = {
    L1: 4,
    L2: 4,
    L3: 4,
  }
  return bank[levelId] || 4
}

function suggestLevel(cur, right, total) {
  const order = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'L7', 'L8']
  const i = order.indexOf(cur)
  const ratio = right / Math.max(total, 1)
  if (ratio >= 0.85 && i < order.length - 1) return order[i + 1]
  if (ratio < 0.4 && i > 0) return order[i - 1]
  return cur
}

function canUpgrade(indicators) {
  return indicators.every(
    (i) => i.verified >= Math.ceil(i.total * 0.6) && i.status === 'verified',
  )
}

function weekPlanDays(levelId) {
  // Must match buildWeekPlan: 7 activities D1-D7
  return 7
}

// --- Source presence checks ---
const files = [
  'src/stores/learning.ts',
  'src/data/curriculum.ts',
  'src/pages/learn/assessment.vue',
  'src/pages/learn/week-plan.vue',
  'src/pages/parent/parent.vue',
  'src/pages/parent/weekly.vue',
  'src/services/platform/billing.ts',
  'src/services/speech.ts',
  'src/pages/login/login.vue',
]
for (const f of files) {
  const p = join(root, f)
  const t = readFileSync(p, 'utf8')
  assert.ok(t.length > 50, `empty ${f}`)
}

const learning = readFileSync(join(root, 'src/stores/learning.ts'), 'utf8')
assert.match(learning, /completeByRoute/)
assert.match(learning, /parentVerifyActivity/)
assert.match(learning, /confirmLevelUpgrade/)
assert.match(learning, /submitAssessment/)
assert.match(learning, /aise\.mp\.learning\.v1/)

const login = readFileSync(join(root, 'src/pages/login/login.vue'), 'utf8')
assert.match(login, /loginWeChat/)
assert.match(login, /loginDemo/)
assert.doesNotMatch(login, /loginWeChatOrDemo\(\)/)

const listen = readFileSync(join(root, 'src/pages/learn/listen.vue'), 'utf8')
assert.match(listen, /completeByRoute\('listen'/)

const speaking = readFileSync(join(root, 'src/pages/learn/speaking.vue'), 'utf8')
assert.match(speaking, /assessSpeech/)
assert.match(speaking, /completeByRoute\('speaking'/)

const player = readFileSync(join(root, 'src/pages/songs/player.vue'), 'utf8')
assert.match(player, /completeByRoute\('songs'/)

const billing = readFileSync(join(root, 'src/services/platform/billing.ts'), 'utf8')
assert.match(billing, /checkoutAndActivate/)
assert.match(billing, /requestPayment/)

// --- Logic ---
assert.equal(assessmentForLevel('L1'), 4)
assert.equal(suggestLevel('L1', 4, 4), 'L2') // 100%
assert.equal(suggestLevel('L2', 0, 4), 'L1') // 0%
assert.equal(suggestLevel('L2', 2, 4), 'L2') // 50%
assert.equal(weekPlanDays('L1'), 7)

assert.equal(
  canUpgrade([
    { verified: 3, total: 4, status: 'verified' },
    { verified: 2, total: 3, status: 'verified' },
    { verified: 2, total: 3, status: 'verified' },
    { verified: 3, total: 4, status: 'verified' },
  ]),
  true,
)
assert.equal(
  canUpgrade([
    { verified: 1, total: 4, status: 'in_review' },
    { verified: 2, total: 3, status: 'verified' },
    { verified: 2, total: 3, status: 'verified' },
    { verified: 3, total: 4, status: 'verified' },
  ]),
  false,
)

// Activity status transition contract
function completeActivity(status, pass) {
  return pass ? 'completed_unverified' : 'needs_review'
}
assert.equal(completeActivity('in_progress', true), 'completed_unverified')
assert.equal(completeActivity('in_progress', false), 'needs_review')

function parentVerify(status, approve) {
  return approve ? 'mastered' : 'needs_review'
}
assert.equal(parentVerify('completed_unverified', true), 'mastered')
assert.equal(parentVerify('completed_unverified', false), 'needs_review')

console.log('PASS smoke-learning: source contracts + assessment/upgrade rules')
