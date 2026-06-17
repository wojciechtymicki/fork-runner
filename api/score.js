export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return res.status(503).json({ error: 'not_configured' });

  const { name, score } = req.body || {};
  if (!name || typeof score !== 'number' || score < 0) {
    return res.status(400).json({ error: 'invalid' });
  }

  try {
    // ZADD leaderboard GT <score> <name> — only updates if new score > existing
    const r = await fetch(`${url}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify([['ZADD', 'leaderboard', 'GT', String(score), name]]),
    });
    const data = await r.json();
    res.json({ ok: true, updated: data[0]?.result === 1 });
  } catch (e) {
    res.status(500).json({ error: 'redis_error' });
  }
}
