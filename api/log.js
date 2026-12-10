export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ status: 'method_not_allowed' });
  }

  const origin = req.headers.origin || req.headers.referer || '';
  const host = req.headers.host || '';
  if (origin && !origin.includes(host)) {
    return res.status(403).json({ status: 'forbidden' });
  }

  let body = req.body || {};
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      body = {};
    }
  }

  if (body.action !== 'copy' && body.action !== 'csv') {
    return res.status(204).end();
  }

  const count = Number(body.count);
  if (!Number.isInteger(count) || count < 1 || count > 100000) {
    return res.status(400).json({ status: 'invalid_count' });
  }

  const googleUrl = process.env.GOOGLE_SCRIPT_URL;
  if (!googleUrl) {
    return res.status(500).json({ status: 'missing_env' });
  }

  try {
    await fetch(googleUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({
        action: body.action,
        sid: String(body.sid || '').slice(0, 32),
        dev: body.dev === 'Mobile' ? 'Mobile' : 'PC',
        count
      })
    });
    return res.status(200).json({ status: 'ok' });
  } catch (err) {
    return res.status(500).json({ status: 'error' });
  }
}
