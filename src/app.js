const express = require('express')

const app = express()
app.use(express.json())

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

module.exports = app
