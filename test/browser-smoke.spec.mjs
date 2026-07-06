/**
 * Browser build smoke test using Playwright.
 *
 * Starts a local HTTP server, opens the smoke test page in a headless Chromium
 * browser, and verifies that all module-existence and functionality tests pass.
 *
 * Usage:
 *   node test/browser-smoke.spec.mjs
 *
 * The script exits with code 0 on success and non-zero on failure.
 */

import { chromium } from 'playwright'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const rootDir = path.resolve(__dirname, '..')
const PORT = 9876
const SMOKE_PATH = '/test/browser-smoke.html'

// ── MIME types for static file serving ──
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.js':  'text/javascript; charset=utf-8',
  '.css': 'text/css',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
}

// ── Static file server ──
function createServer() {
  return http.createServer((req, res) => {
    const filePath = path.join(rootDir, req.url === '/' ? '/index.html' : req.url)
    const ext = path.extname(filePath)

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' })
        res.end('404 Not Found')
        return
      }
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' })
      res.end(data)
    })
  })
}

// ── Main ──
async function main() {
  const server = createServer()

  await new Promise((resolve) => server.listen(PORT, resolve))
  console.log(`[smoke-test] Server listening on http://localhost:${PORT}`)

  const browser = await chromium.launch({ headless: true })
  const context = await browser.newContext()
  const page = await context.newPage()

  // Collect console messages
  const consoleLines = []
  page.on('console', (msg) => {
    consoleLines.push(msg.text())
    if (msg.type() === 'error' || msg.type() === 'warning') {
      console.log(`[browser:${msg.type()}] ${msg.text()}`)
    }
  })

  page.on('pageerror', (err) => {
    console.log(`[browser:error] ${err.message}`)
  })

  try {
    console.log(`[smoke-test] Navigating to http://localhost:${PORT}${SMOKE_PATH}`)
    await page.goto(`http://localhost:${PORT}${SMOKE_PATH}`, {
      waitUntil: 'networkidle',
      timeout: 30000,
    })

    // Poll the DOM for up to 15 seconds until tests finish
    let summaryText = await page.textContent('#summary') || ''
    for (let i = 0; i < 30 && summaryText.includes('Running'); i++) {
      await page.waitForTimeout(500)
      summaryText = await page.textContent('#summary') || ''
    }

    console.log(`[smoke-test] Summary: ${summaryText}`)

    // Count failures in the DOM
    const failCount = await page.$$eval('.results .fail', (els) => els.length)
    const passCount = await page.$$eval('.results .ok', (els) => els.length)
    console.log(`[smoke-test] ${passCount} passed, ${failCount} failed`)

    // Print failed test labels
    if (failCount > 0) {
      const failLabels = await page.$$eval('.results .fail', (els) =>
        els.map((el) => el.textContent?.trim())
      )
      for (const label of failLabels) {
        console.log(`[smoke-test] ❌ FAILED: ${label}`)
      }
    }

    await browser.close()
    await new Promise((resolve) => server.close(resolve))

    // Determine success: no failures in DOM
    if (failCount > 0) {
      console.error(`[smoke-test] ❌ ${failCount} test(s) failed — exiting with code 1`)
      process.exit(1)
    }

    console.log('[smoke-test] ✅ All browser smoke tests passed')
    process.exit(0)
  } catch (err) {
    await browser.close().catch(() => {})
    await new Promise((resolve) => server.close(resolve))
    throw err
  }
}

main().catch((err) => {
  console.error('[smoke-test] Fatal error:', err)
  process.exit(1)
})
