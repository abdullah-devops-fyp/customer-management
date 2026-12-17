import request from 'supertest'
import { describe, expect, it } from 'vitest'
import app from '../src/app.js'

describe('Node template endpoints', () => {
  it('GET /health returns 200 ok', async () => {
    const res = await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('ok')
  })

  it('GET /api/info returns 200 with service metadata', async () => {
    const res = await request(app).get('/api/info')
    expect(res.status).toBe(200)
    expect(res.body.runtime).toBe('node')
    expect(res.body.version).toBe('1.1.0')
  })

  it('GET /metrics returns Prometheus request metrics', async () => {
    await request(app).get('/health')
    const res = await request(app).get('/metrics')
    expect(res.status).toBe(200)
    expect(res.text).toContain('http_requests_total')
    expect(res.text).toContain('http_request_duration_seconds')
  })
})
