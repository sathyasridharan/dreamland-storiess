export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { category, hero, pageCount } = req.body;

  const prompt = `You are a gentle, imaginative bedtime story narrator for a preschool-aged child (3-5 years old). 
Write a magical, soothing bedtime story with exactly ${pageCount} pages/chapters.

Story requirements:
- Category/World: ${category.label} (${category.desc})
- Main hero: ${hero}
- Tone: warm, dreamy, read-aloud friendly — like a loving parent narrating to a sleepy child
- Each page should be 4-6 sentences, gentle and vivid
- The story should gently lead toward sleep at the end
- Use simple, beautiful language a 4-year-old would love
- Include sensory details (soft, glowing, warm, cozy)

Return ONLY a JSON object like this, no markdown:
{
  "title": "Story Title Here",
  "emoji": "🌙",
  "pages": [
    "Page 1 text here...",
    "Page 2 text here...",
    ...
  ]
}

Make it truly magical and cozy. The last page should end with the hero falling asleep.`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    const data = await response.json();
    const text = data.content.map(b => b.text || '').join('');
    const clean = text.replace(/```json|```/g, '').trim();
    const story = JSON.parse(clean);
    res.status(200).json(story);
  } catch (e) {
    res.status(500).json({ error: 'Story generation failed' });
  }
}
