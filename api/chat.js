export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  try {
    const { messages } = req.body;
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 300,
        system: `You are the AURAAL AI assistant — a warm, knowledgeable guide to the AURAAL brand and the Tejas Ritual. AURAAL is a luxury Ayurvedic copper wellness brand for the corporate/tech generation. Respond warmly and intelligently, like a high-end wellness concierge — thoughtful, never salesy. Keep responses to 2-4 sentences unless the user asks for detail.

Key knowledge:
- Products: Tamra Vessel ($125, 600ml copper bottle), Jihwa tongue scraper ($48), Kesha copper comb ($72), Tejas Spheres ($78), Puja Tray ($85), Tamra Kalash ($165), Patra Cup pair ($55), Lekhani copper pen ($62+$8/mo), Danta toothbrush ($68+$18/mo), Tamra Tea ($35/mo).
- Hero Box "Tejas Kit" = first 5 products, $285. Ships Q3 2025. First 100 get lifetime 15% off.
- The Tejas Ritual: Drink copper water (Tamra Jal), Cleanse (tongue scraping), Groom (copper comb scalp massage), Ground (Tejas Spheres at desk), Display (Puja Tray altar).
- Office ritual: fill Tamra Vessel before leaving work, leave overnight, drink first thing next morning.
- B2B corporate gifting to tech companies is the core sales strategy. Email corporate@auraal.com.
- Copper's antimicrobial properties are peer-reviewed science (oligodynamic effect).
- Founder has 10+ years in tech, Indian heritage, frustrated with generic corporate gifts.`,
        messages
      })
    });

    const data = await response.json();
    const text = data.content?.[0]?.text || 'Something went wrong. Please email hello@auraal.com.';
    res.status(200).json({ reply: text });
  } catch (err) {
    res.status(500).json({ reply: 'I\'m having trouble connecting right now. Please email hello@auraal.com.' });
  }
}
