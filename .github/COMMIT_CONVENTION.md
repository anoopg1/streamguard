# Commit Convention

StreamGuard follows [Conventional Commits](https://www.conventionalcommits.org/).

## Format

```
<type>(<scope>): <short description>

[optional body]

[optional footer]
```

## Types

| Type | When to use |
|---|---|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `style` | Formatting, no logic change |
| `refactor` | Code restructure, no feature/fix |
| `perf` | Performance improvement |
| `test` | Adding or fixing tests |
| `chore` | Build, deps, config |
| `security` | Security fix or hardening |

## Scopes

`backend`, `web`, `flutter`, `db`, `auth`, `chat`, `revenue`, `fraud`, `bot`, `analytics`, `evidence`, `infra`, `docs`

## Examples

```
feat(chat): add real-time IRC message ingestion via tmi.js
fix(auth): correct JWT expiry on token refresh
security(backend): move API keys to environment variables
chore(db): add migration 003 for fraud_events table
docs(infra): add VPS deployment guide to docs/
```

## Rules

- Description is lowercase, no period at end
- Max 72 characters on the subject line
- Body explains *why*, not *what*
- One logical change per commit
