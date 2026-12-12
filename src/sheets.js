// Browser OAuth adapter. Load Google Identity Services before use.
// Tokens remain in memory; never persist them or include them in URLs.
export function createSheetsClient(clientId) {
  let token = null, expiresAt = 0, pending = false;
  const authorize = () => new Promise((resolve, reject) => {
    if (pending) return reject(new Error("Authorization already in progress"));
    pending = true;
    const fail = e => { pending = false; reject(new Error(e.error || e.type || "Authorization failed")); };
    try {
      const client = google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope: "https://www.googleapis.com/auth/spreadsheets.readonly",
        callback: r => {
          if (r.error) return fail(r);
          pending = false; token = r.access_token;
          expiresAt = Date.now() + Number(r.expires_in) * 1000;
          resolve();
        },
        error_callback: fail
      });
      client.requestAccessToken();
    } catch (e) { pending = false; reject(e); }
  });
  async function read(spreadsheetId, ranges) {
    if (!token || Date.now() >= expiresAt - 30000) throw new Error("Sign in again to refresh access");
    const url = new URL("https://sheets.googleapis.com/v4/spreadsheets/" + encodeURIComponent(spreadsheetId) + "/values:batchGet");
    for (const range of ranges) url.searchParams.append("ranges", range);
    url.searchParams.set("valueRenderOption", "UNFORMATTED_VALUE");
    const response = await fetch(url, {headers: {Authorization: "Bearer " + token}, cache: "no-store"});
    if (response.status === 401) { token = null; expiresAt = 0; }
    if (!response.ok) throw new Error("Sheets request failed: " + response.status);
    return (await response.json()).valueRanges || [];
  }
  function signOut() {
    const previous = token; token = null; expiresAt = 0;
    if (previous) google.accounts.oauth2.revoke(previous, () => {});
  }
  return {authorize, read, signOut};
}
