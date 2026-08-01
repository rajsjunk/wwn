## One-command production deploy (for agents)

After the user adds secrets to the Cursor environment, run:

```bash
./scripts/deploy-production.sh
```

### Required secrets

| Secret | How to get it |
|--------|----------------|
| `VERCEL_TOKEN` | [vercel.com/account/tokens](https://vercel.com/account/tokens) → Create Token |
| `NEON_API_KEY` | [console.neon.tech/app/settings/api-keys](https://console.neon.tech/app/settings/api-keys) |

Alternatively, set `DATABASE_URL` directly instead of `NEON_API_KEY`.

### Optional

| Secret | Purpose |
|--------|---------|
| `VERCEL_ORG_ID` | Pin to a specific Vercel team |
| `BETTER_AUTH_SECRET` | Auto-generated if omitted |
