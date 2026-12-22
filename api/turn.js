// Hands out temporary TURN credentials; the key's secret stays in Vercel's environment.
// shortcut: anyone can call this and spend the TURN quota; add rate limiting (Vercel Firewall) if usage grows.
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const r = await fetch(`https://rtc.live.cloudflare.com/v1/turn/keys/${process.env.TURN_KEY_ID}/credentials/generate-ice-servers`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.TURN_API_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ ttl: 4 * 60 * 60 }),
    });
    if (!r.ok) throw new Error('Cloudflare answered ' + r.status);
    res.status(200).json(await r.json());
  } catch (e) {
    console.error(e.message);
    res.status(502).json({ error: 'relay unavailable', reason: e.message, hasKeyId: !!process.env.TURN_KEY_ID, hasToken: !!process.env.TURN_API_TOKEN });
  }
};
