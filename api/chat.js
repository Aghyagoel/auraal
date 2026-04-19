const https = require('https');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { messages } = req.body || {};
  if (!messages) return res.status(400).json({ reply: 'Missing messages.' });

  const payload = JSON.stringify({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 300,
    system: `You are the AURAAL AI assistant — a warm, knowledgeable guide for the AURAAL luxury Ayurvedic copper wellness brand. Be concise (2-4 sentences), thoughtful, and never salesy.

Products: Tamra Vessel $125 (600ml copper bottle, fill overnight), Jihwa tongue scraper $48, Kesha copper comb $72, Tejas Spheres $78 (desk focus orbs), Puja Tray $85 (copper altar tray), Tamra Kalash $165 (1.2L home vessel), Patra Cup pair $55, Lekhani copper pen $62+$8/mo, Danta toothbrush $68+$18/mo, Tamra Tea $35/mo.
Hero Box "Tejas Kit" = 5 products bundled for $285. Ships Q3 2025. First 100 get lifetime 15% off.
The Tejas Ritual: Drink Tamra Jal, scrape tongue, comb scalp (Marma points), rotate Tejas Spheres at desk, display on Puja Tray.
Office ritual: fill Tamra Vessel before leaving office, leave overnight, drink first thing next morning.
B2B corporate gifting to tech companies is core strategy. Email corporate@auraal.com for bulk orders.
Copper's antimicrobial properties are peer-reviewed science (oligodynamic effect).`,
    messages: messages
  });

  const options = {
    hostname: 'api.anthropic.com',
    path: '/v1/messages',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(payload),
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    }
  };

  return new Promise((resolve) => {
    const apiReq = https.request(options, (apiRes) => {
      let data = '';
      apiRes.on('data', chunk => data += chunk);
      apiRes.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          const reply = parsed.content?.[0]?.text || 'I couldn\'t process that. Please email hello@auraal.com.';
          res.status(200).json({ reply });
        } catch (e) {
          res.status(200).json({ reply: 'I\'m having a moment. Please email hello@auraal.com.' });
        }
        resolve();
      });
    });
    apiReq.on('error', () => {
      res.status(200).json({ reply: 'Connection issue. Please email hello@auraal.com.' });
      resolve();
    });
    apiReq.write(payload);
    apiReq.end();
  });
};
