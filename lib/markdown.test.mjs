// Run: node --test lib/markdown.test.mjs  (Node 22.18+ strips types from the imported .ts)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { escapeMd } from './markdown.ts'

test('escapes markdown and HTML metacharacters', () => {
  assert.equal(escapeMd('[x](javascript:alert(1))'), '\\[x\\](javascript:alert(1))')
  assert.equal(escapeMd('<img src=x onerror=alert(1)>'), '\\<img src=x onerror=alert(1)\\>')
  assert.equal(escapeMd('a | b & `c` \\ d'), 'a \\| b \\& \\`c\\` \\\\ d')
})

test('flattens newlines so log text cannot start a new heading', () => {
  assert.equal(escapeMd('line1\n# Fake heading\r\nline3'), 'line1 \\# Fake heading line3')
})

test('handles null and non-string values', () => {
  assert.equal(escapeMd(null), '')
  assert.equal(escapeMd(42), '42')
})
