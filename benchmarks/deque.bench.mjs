/**
 * Deque performance benchmarks.
 *
 * Measures push, pop, shift, unshift, queue FIFO, and random get() access
 * with varying dataset sizes and compares against native Array.
 *
 * Usage:
 *   node benchmarks/deque.bench.mjs
 */

import { existsSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const distPath = resolve(__dirname, '../dist/browser.mjs')
if (!existsSync(distPath)) {
  console.error('Error: dist/browser.mjs not found. Run `pnpm run build-fast` first to build the browser bundle.')
  process.exit(1)
}

const mod = await import(distPath)
const Deque = mod.Deque

function fmt(n) { return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }
function fmtInt(n) { return n.toLocaleString('en-US') }

function elapsed(ms) {
  if (ms >= 1000) return `${fmt(ms / 1000)} s`
  if (ms >= 1) return `${fmt(ms)} ms`
  return `${fmt(ms * 1000)} μs`
}

/**
 * Runs a benchmark with 5 iterations, 3 warmup rounds.
 * Reports median of 3 (discarding fastest + slowest).
 * For isolated operations (pop/shift/get): `setupFn` prepares data, `measureFn` times only the operation.
 */
function bench(label, setupFn, measureFn) {
  if (typeof setupFn === 'function' && typeof measureFn === 'function') {
    // Isolated measurement: setup is NOT timed
    for (let w = 0; w < 3; w++) { const ctx = setupFn(); measureFn(ctx) }
    const times = []
    for (let iter = 0; iter < 5; iter++) {
      const ctx = setupFn()
      const t0 = performance.now()
      measureFn(ctx)
      times.push(performance.now() - t0)
    }
    times.sort((a, b) => a - b)
    const avgMs = times.slice(1, -1).reduce((a, b) => a + b, 0) / (times.length - 2)
    return { label, avgMs, opsPerSec: (1 / avgMs) * 1000 }
  }
  // Simple: everything is measured (setup + operation)
  const fn = setupFn
  for (let w = 0; w < 3; w++) fn()
  const times = []
  for (let iter = 0; iter < 5; iter++) {
    const t0 = performance.now()
    fn()
    times.push(performance.now() - t0)
  }
  times.sort((a, b) => a - b)
  const avgMs = times.slice(1, -1).reduce((a, b) => a + b, 0) / (times.length - 2)
  return { label, avgMs, opsPerSec: (1 / avgMs) * 1000 }
}

const SIZES = [1_000, 10_000, 100_000, 1_000_000]

console.log('# Deque Performance Benchmarks')
console.log()
console.log('Methodology: 5 iterations per benchmark, discard fastest/slowest (median of 3), 3 warmup rounds.')
console.log('Pop/shift/get: setup (push) excluded from measurement; only the target operation is timed.')
console.log()

// ── Operation Benchmarks ──
console.log('## Operation Benchmarks')
console.log()
console.log('| Operation | Median time | Ops/sec |')
console.log('|-----------|-------------|---------|')

for (const size of SIZES) {
  const r = bench(`push ${fmtInt(size)} items`, () => {
    const dq = new Deque(); for (let i = 0; i < size; i++) dq.push(i)
  })
  console.log(`| ${r.label} | ${elapsed(r.avgMs)} | ${fmtInt(Math.round(r.opsPerSec))} |`)
}

for (const size of SIZES) {
  const r = bench(`pop ${fmtInt(size)} items`,
    () => { const dq = new Deque(); for (let i = 0; i < size; i++) dq.push(i); return dq },
    (dq) => { for (let i = 0; i < size; i++) dq.pop() }
  )
  console.log(`| ${r.label} | ${elapsed(r.avgMs)} | ${fmtInt(Math.round(r.opsPerSec))} |`)
}

for (const size of SIZES.filter(s => s <= 100_000)) {
  const r = bench(`shift ${fmtInt(size)} items`,
    () => { const dq = new Deque(); for (let i = 0; i < size; i++) dq.push(i); return dq },
    (dq) => { for (let i = 0; i < size; i++) dq.shift() }
  )
  console.log(`| ${r.label} | ${elapsed(r.avgMs)} | ${fmtInt(Math.round(r.opsPerSec))} |`)
}

for (const size of [1_000, 10_000, 100_000]) {
  const r = bench(`unshift ${fmtInt(size)} items`, () => {
    const dq = new Deque(); for (let i = 0; i < size; i++) dq.unshift(i)
  })
  console.log(`| ${r.label} | ${elapsed(r.avgMs)} | ${fmtInt(Math.round(r.opsPerSec))} |`)
}

{
  const size = 100_000
  const r = bench(`queue FIFO (push+shift) ${fmtInt(size)} pairs`, () => {
    const dq = new Deque(); for (let i = 0; i < size; i++) { dq.push(i); dq.shift() }
  })
  console.log(`| ${r.label} | ${elapsed(r.avgMs)} | ${fmtInt(Math.round(r.opsPerSec))} |`)
}

{
  const size = 100_000
  const r = bench(`get() random access ${fmtInt(size)} items`,
    () => { const dq = new Deque(); for (let i = 0; i < size; i++) dq.push(i); return dq },
    (dq) => { for (let i = 0; i < size; i++) dq.get(Math.floor(Math.random() * size)) }
  )
  console.log(`| ${r.label} | ${elapsed(r.avgMs)} | ${fmtInt(Math.round(r.opsPerSec))} |`)
}

// ── Native Array Comparison ──
console.log()
console.log('## Native Array vs Deque (100,000 items)')
console.log()
console.log('| Operation | Median time | Ops/sec | Ratio |')
console.log('|-----------|-------------|---------|-------|')

{
  const size = 100_000

  const arrPush = bench(`Array push ${fmtInt(size)} items`, () => {
    const arr = []; for (let i = 0; i < size; i++) arr.push(i)
  })
  const dqPush = bench(`Deque push ${fmtInt(size)} items`, () => {
    const dq = new Deque(); for (let i = 0; i < size; i++) dq.push(i)
  })
  console.log(`| ${arrPush.label} | ${elapsed(arrPush.avgMs)} | ${fmtInt(Math.round(arrPush.opsPerSec))} | — |`)
  console.log(`| ${dqPush.label} | ${elapsed(dqPush.avgMs)} | ${fmtInt(Math.round(dqPush.opsPerSec))} | ${fmt(dqPush.avgMs / arrPush.avgMs)}x |`)

  const arrPop = bench(`Array pop ${fmtInt(size)} items`,
    () => { const arr = []; for (let i = 0; i < size; i++) arr.push(i); return arr },
    (arr) => { for (let i = 0; i < size; i++) arr.pop() }
  )
  const dqPop = bench(`Deque pop ${fmtInt(size)} items`,
    () => { const dq = new Deque(); for (let i = 0; i < size; i++) dq.push(i); return dq },
    (dq) => { for (let i = 0; i < size; i++) dq.pop() }
  )
  console.log(`| ${arrPop.label} | ${elapsed(arrPop.avgMs)} | ${fmtInt(Math.round(arrPop.opsPerSec))} | — |`)
  console.log(`| ${dqPop.label} | ${elapsed(dqPop.avgMs)} | ${fmtInt(Math.round(dqPop.opsPerSec))} | ${fmt(dqPop.avgMs / arrPop.avgMs)}x |`)

  const arrShift = bench(`Array shift ${fmtInt(size)} items`,
    () => { const arr = []; for (let i = 0; i < size; i++) arr.push(i); return arr },
    (arr) => { for (let i = 0; i < size; i++) arr.shift() }
  )
  const dqShift = bench(`Deque shift ${fmtInt(size)} items`,
    () => { const dq = new Deque(); for (let i = 0; i < size; i++) dq.push(i); return dq },
    (dq) => { for (let i = 0; i < size; i++) dq.shift() }
  )
  console.log(`| ${arrShift.label} | ${elapsed(arrShift.avgMs)} | ${fmtInt(Math.round(arrShift.opsPerSec))} | — |`)
  console.log(`| ${dqShift.label} | ${elapsed(dqShift.avgMs)} | ${fmtInt(Math.round(dqShift.opsPerSec))} | ${fmt(dqShift.avgMs / arrShift.avgMs)}x |`)
}

// ── Push Performance Trend ──
console.log()
console.log('## Push Performance Trend')
console.log()
console.log('| Items | Time | Items/sec |')
console.log('|-------|------|-----------|')
const TREND_SIZES = [100, 1_000, 10_000, 100_000, 1_000_000]
for (const size of TREND_SIZES) {
  const dq = new Deque()
  const t0 = performance.now()
  for (let i = 0; i < size; i++) dq.push(i)
  const ms = performance.now() - t0
  console.log(`| ${fmtInt(size)} | ${elapsed(ms)} | ${fmtInt(Math.round((size / ms) * 1000))} |`)
}

// ── Correctness Verification ──
console.log()
console.log('## Correctness Verification')
const v = new Deque()
for (let i = 0; i < 1000; i++) v.push(i)
let ok = true
for (let i = 0; i < 1000; i++) { if (v.shift() !== i) { ok = false; break } }
console.log()
const label = ok ? '✅ All 1,000 push+shift values match (FIFO order preserved)' : '❌ MISMATCH!'
console.log(`**Result**: ${label}`)
console.log()
