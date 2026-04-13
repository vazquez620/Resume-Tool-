const express = require('express');
const Anthropic = require('@anthropic-ai/sdk');

const router = express.Router();

function sanitizeText(text) {
  return text
    .replace(/[\u200B-\u200D\uFEFF\u00AD\u034F\u115F\u1160\u17B4\u17B5\u2028\u2029]/g, '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');
}

// POST /api/inspire
router.post('/', async (req, res) => {
  try {
    let { jobTitle, requirements } = req.body;

    if (!jobTitle || typeof jobTitle !== 'string') {
      return res.status(400).json({ error: 'Job title is required' });
    }

    jobTitle = sanitizeText(jobTitle.slice(0, 200));
    requirements = requirements ? sanitizeText(String(requirements).slice(0, 1000)) : '';

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const systemPrompt = `You are a career coach and resume expert.
Return valid JSON only, no markdown fences, no explanation.`;

    const userPrompt = `Generate 3 distinct candidate profile archetypes for the following role.

Job Title: ${jobTitle}
${requirements ? `Additional Requirements: ${requirements}` : ''}

Return ONLY valid JSON with this exact shape:
{
  "archetypes": [
    {
      "name": <string, archetype name e.g. "The Specialist">,
      "summary": <string, 2-sentence example professional summary>,
      "bullets": [<string>, <string>, <string>, <string>],
      "skills": [<string>, <string>, <string>, <string>, <string>, <string>],
      "tip": <string, one actionable resume tip for this archetype>
    }
  ]
}
The archetypes array must contain exactly 3 items. The skills array must have 6-8 items.`;

    const message = await client.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 1500,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }],
    });

    const raw = message.content[0].text.trim();
    let result;
    try {
      result = JSON.parse(raw);
    } catch {
      return res.status(502).json({ error: 'AI returned invalid JSON', raw });
    }

    return res.json(result);
  } catch (err) {
    console.error('Inspire error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
