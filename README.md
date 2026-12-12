# East Command Centre — CY2027

Management dashboard for East Region logistics operations.

## Planned modules
- Daily revenue and AOP tracking by vertical and CCV
- Scheduled and on-demand performance
- CRE, Area Lead and field operations accountability
- Growth, churn, margin and scenario simulations
- Source freshness and validation

## Security architecture
Use authenticated Google Sheets API access with read-only OAuth scopes and authorized users. Never publish source sheets, business data, access tokens, service account keys or credentials in this repository. Use synthetic data for public demonstrations. Production access must be restricted to authorized staff.

## Status
Repository initialized. Existing dashboard source import, source mapping, OAuth configuration, testing and deployment are pending.
