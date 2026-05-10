import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { prompt, apiKeys } = await req.json();

    // 1. Try OpenAI if user provided a key
    if (apiKeys?.openai) {
      try {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKeys.openai}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content:
                  'You are an expert resume writer and career coach. Provide professional, concise, and impactful content.',
              },
              { role: 'user', content: prompt },
            ],
            max_tokens: 1000,
            temperature: 0.7,
          }),
        });
        const data = await res.json();
        if (data.choices?.[0]?.message?.content) {
          return NextResponse.json({ result: data.choices[0].message.content });
        }
      } catch (err) {
        console.warn('OpenAI call failed, falling back...', err);
      }
    }

    // 2. Try Gemini using user key or server environment variable
    const geminiKey = apiKeys?.gemini || process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { maxOutputTokens: 1000, temperature: 0.7 },
            }),
          }
        );
        const data = await res.json();
        if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
          return NextResponse.json({ result: data.candidates[0].content.parts[0].text });
        }
      } catch (err) {
        console.warn('Gemini call failed', err);
      }
    }

    return NextResponse.json(
      { error: 'Please configure your API keys in Settings to use AI features. Go to Settings → API Keys and enter your OpenAI or Gemini API key.' },
      { status: 400 }
    );
  } catch (err) {
    console.error('AI API Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
