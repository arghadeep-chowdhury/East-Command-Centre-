# Setup and deployment

1. Create or select an organization-approved Google Cloud project. Enable Google Sheets API.
2. Configure Google Auth Platform consent and audience. Use an internal audience if eligible; otherwise restrict testing to approved users.
3. Create a Web application OAuth client ID with the exact HTTPS deployment origin as an authorized JavaScript origin. Never put a client secret in browser code.
4. Load https://accounts.google.com/gsi/client and import src/sheets.js. Supply the OAuth client ID at runtime.
5. Map approved source spreadsheet IDs and tab ranges at runtime; do not commit confidential source mappings to a public repository.
6. Call authorize from a user click, then read approved ranges. Validate schemas before calculating KPIs. Refresh while authorized; on expiry prompt for renewed authorization. Clear rendered data on sign-out.
7. Import the existing dashboard source and test with synthetic data first. Verify access denial for unauthorized accounts, schema errors, token expiry, sign-out, and refresh failures.
8. Deploy to an organization-approved authenticated HTTPS host. A private GitHub repository alone does not guarantee a private website. Do not publish production data as static assets or make source sheets public.

Status: adapter implemented, not yet integrated or tested against live Google Sheets. Existing dashboard source, OAuth configuration, source mapping and hosting access are required.
