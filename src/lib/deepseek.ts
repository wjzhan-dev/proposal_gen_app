import OpenAI from 'openai';

const deepseek = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY!,
  baseURL: 'https://api.deepseek.com/v1',
});

export async function generateProposalContent(
  description: string
): Promise<{
  proposalTitle: string;
  sections: {
    slug: string;
    title: string;
    subtitle?: string;
    content: string;
    details?: { label: string; value: string }[];
    items?: string[];
    rows?: {
      label: string;
      description: string;
      quantity: number;
      unitPrice: number;
      total: number;
    }[];
  }[];
  totalAmount: number;
}> {
  const sectionSpec = `
    { "slug": "cover", "title": "...", "subtitle": "...", "content": "..." },
    { "slug": "intro", "title": "Introduction", "content": "2-3 paragraph executive summary" },
    { "slug": "team", "title": "Our Team", "content": "Team description", "details": [{"label":"Name","value":"..."}] },
    { "slug": "overview", "title": "Event Overview", "content": "Purpose and scope", "details": [{"label":"Expected Guests","value":"..."}] },
    { "slug": "details", "title": "Key Details", "content": "Event specifics", "details": [{"label":"Date","value":"..."}, {"label":"Venue","value":"..."}] },
    { "slug": "schedule", "title": "Schedule", "content": "Event timeline", "items": ["09:00 - Opening Remarks", ...] },
    { "slug": "activities", "title": "Activities", "content": "Description", "items": ["Activity 1", ...] },
    { "slug": "awards", "title": "Awards & Recognition", "content": "Description", "items": ["Award 1", ...] },
    { "slug": "menu", "title": "Food & Beverage", "content": "Catering details", "items": ["Menu option 1", ...] },
    { "slug": "budget", "title": "Budget", "content": "Cost breakdown", "rows": [{"label":"Item","description":"...","quantity":1,"unitPrice":5000,"total":5000}] },
    { "slug": "closing", "title": "Thank You", "content": "Closing message and contact information" }
  `;

  const systemPrompt = `You are a professional proposal writer specializing in elegant, minimal, Apple-style proposals.
Your writing is concise, warm, and confident. Use clean, direct language. Avoid jargon.
The proposal should feel premium and thoughtful — like an Apple keynote slide.
Format all monetary values as numbers (not strings). All sections must be filled with relevant, specific content.`;

  const userPrompt = `Generate a complete, polished event proposal based on this description:

"${description}"

Return ONLY a JSON object with this exact structure — no additional text, no markdown fencing:
{
  "proposalTitle": "The event title",
  "sections": [${sectionSpec}],
  "totalAmount": 0
}

The "totalAmount" should be the sum of all budget row totals (quantity × unitPrice).
If the description doesn't specify budget details, create a reasonable budget with 5-8 line items.
Make ALL content specific to the description provided — no generic placeholder text.`;

  const response = await deepseek.chat.completions.create({
    model: 'deepseek-v4-pro',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.7,
    max_tokens: 8000,
  });

  const content = response.choices[0]?.message?.content;
  if (!content) throw new Error('DeepSeek returned empty response');

  try {
    return JSON.parse(content);
  } catch {
    // Handle markdown-fenced JSON
    const cleaned = content
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();
    return JSON.parse(cleaned);
  }
}
