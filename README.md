# customer-management

Customer management REST API for Alpha Development Team

- **Team:** Alpha Development Team
- **Environment:** staging
- **Runtime:** Node.js (Express)

## Endpoints

- `GET /health` — liveness and readiness health check
- `GET /api/info` — application metadata

## Local development

```powershell
npm install
npm test
npm start
```

The server listens on `PORT` (default `3000`).
