export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method !== 'GET') return res.status(405).end();

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return res.status(503).json({ error: 'not_configured' });

  try {
    const r = await fetch(`${url}/zrevrange/leaderboard/0/49/withscores`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await r.json();
    // result is [name, score, name, score, ...]
    const scores = [];
    for (let i = 0; i < (data.result || []).length; i += 2) {
      scores.push({ name: data.result[i], score: parseInt(data.result[i + 1], 10) });
    }
    res.json(scores);
  } catch (e) {
    res.status(500).json({ error: 'redis_error' });
  }
}
