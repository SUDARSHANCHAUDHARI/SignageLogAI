import { test } from 'node:test'
import assert from 'node:assert/strict'
import { onRequestPost } from '../functions/api/investigate'
import type { KVNamespaceLike } from '../lib/storage/kv'
import type { Investigation } from '../lib/types'

function memoryKV(): KVNamespaceLike & { store: Map<string, string> } {
  const store = new Map<string, string>()
  return {
    store,
    async get(key) { return store.get(key) ?? null },
    async put(key, value) { store.set(key, value) },
    async delete(key) { store.delete(key) },
    async list(options) {
      const prefix = options?.prefix ?? ''
      const keys = [...store.keys()].filter((name) => name.startsWith(prefix)).map((name) => ({ name }))
      return { keys, list_complete: true }
    },
  }
}

function post(body: unknown): Request {
  return new Request('http://localhost/api/investigate', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  })
}

test('POST /api/investigate parses logs and saves the investigation without an API key', async () => {
  const kv = memoryKV()
  const logs = [
    '2026-10-22 10:00:00 ERROR Failed to load content: net::ERR_CONNECTION_TIMED_OUT',
    '2026-10-22 10:00:05 INFO Player heartbeat ok',
  ].join('\n')

  const res = await onRequestPost({ request: post({ logs, title: 'Smoke' }), env: { SIGNAGE_KV: kv } })

  assert.equal(res.status, 200)
  const investigation = (await res.json()) as Investigation
  assert.equal(investigation.title, 'Smoke')
  assert.equal(investigation.events.length, 1)
  assert.equal(investigation.events[0].level, 'ERROR')
  assert.equal(investigation.severity, 'MEDIUM')
  assert.deepEqual(JSON.parse(kv.store.get(`investigation:${investigation.id}`)!), investigation)
})

test('POST /api/investigate rejects empty logs', async () => {
  const kv = memoryKV()
  const res = await onRequestPost({ request: post({ logs: '   ' }), env: { SIGNAGE_KV: kv } })
  assert.equal(res.status, 400)
  assert.equal(kv.store.size, 0)
})
