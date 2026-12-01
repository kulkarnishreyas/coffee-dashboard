# ☕ Coffee Dashboard — React on AWS Lambda with GitHub Actions CI/CD

A small React (Vite) sales dashboard served by a single AWS Lambda function
(via a Lambda Function URL). Every merge to `main` deploys automatically.

```
PR opened ──► ci.yml      : npm ci → lint → build → handler smoke test   (no AWS access)
merge to main ──► deploy.yml : same checks → zip → OIDC login to AWS → update Lambda → verify live URL
```

## Project layout

| Path | What it is |
|---|---|
| `src/` | React dashboard (`App.jsx`, `BarChart.jsx`, `sampleData.js`) |
| `lambda/index.mjs` | Lambda handler: serves `dist/` + JSON API at `/api/stats` and `/api/health` |
| `lambda/test-local.mjs` | Calls the handler locally against `dist/` (used by CI too) |
| `.github/workflows/ci.yml` | Runs on pull requests to `main` |
| `.github/workflows/deploy.yml` | Runs on push to `main` (i.e. merged PRs) + manual button |
| `aws/trust-policy.json` | IAM role trust policy template (who may assume the deploy role) |
| `aws/deploy-policy.json` | IAM permissions policy template (what the deploy role may do) |
| `DEPLOYMENT.md` | **Checklist of everything needed to deploy** |

## Run locally

```bash
npm install
npm run dev                 # http://localhost:5173 (uses sample data)
npm run lint
npm run build               # -> dist/
node lambda/test-local.mjs  # exercises the Lambda handler against dist/
```

## Deploy

See [DEPLOYMENT.md](DEPLOYMENT.md).
