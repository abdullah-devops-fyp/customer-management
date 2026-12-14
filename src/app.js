const express = require('express')
const client = require('prom-client')

const register = new client.Registry()
client.collectDefaultMetrics({ register })

const httpRequestsTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status'],
  registers: [register],
})

const httpRequestDurationSeconds = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5],
  registers: [register],
})

const app = express()
app.use(express.json())

app.use((req, res, next) => {
  const start = process.hrtime.bigint()
  res.on('finish', () => {
    const durationSec = Number(process.hrtime.bigint() - start) / 1e9
    const route = req.route ? req.route.path : req.path
    const status = String(res.statusCode)
    if (route !== '/metrics') {
      httpRequestsTotal.inc({ method: req.method, route, status })
      httpRequestDurationSeconds.observe(
        { method: req.method, route, status },
        durationSec,
      )
      const level =
        res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info'
      console.log(
        JSON.stringify({
          level,
          service: 'customer-management',
          method: req.method,
          path: req.path,
          status: res.statusCode,
          durationMs: Math.round(durationSec * 1000 * 100) / 100,
        }),
      )
    }
  })
  next()
})

app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'customer-management',
  })
})

app.get('/api/info', (_req, res) => {
  res.status(200).json({
    name: 'customer-management',
    description: 'Customer management REST API for Alpha Development Team',
    team: 'Alpha Development Team',
    environment: 'staging',
    version: '1.0.0',
    runtime: 'node',
  })
})

app.get('/metrics', async (_req, res) => {
  res.set('Content-Type', register.contentType)
  res.end(await register.metrics())
})

app.use((err, req, res, _next) => {
  console.error(
    JSON.stringify({
      level: 'error',
      service: 'customer-management',
      method: req.method,
      path: req.path,
      message: err instanceof Error ? err.message : 'Internal server error',
    }),
  )
  res.status(500).json({ status: 'error', message: 'Internal server error' })
})

module.exports = app
