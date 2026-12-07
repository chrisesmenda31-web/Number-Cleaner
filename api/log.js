export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ status: 'method_not_allowed' });
  }

  const origin = req.headers.origin || req.headers.referer || '';
  const host = req.headers.host || '';
  if (origin && !origin.includes(host)) {
    return res.status(403).json({ status: 'forbidden' });
  }

  const googleUrl = process.env.GOOGLE_SCRIPT_URL;
  if (!googleUrl) {
    return res.status(500).json({ status: 'missing_env' });
  }

  try {
    const payload = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    await fetch(googleUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: payload
    });
    return res.status(200).json({ status: 'ok' });
  } catch (err) {
    return res.status(500).json({ status: 'error' });
  }
}
