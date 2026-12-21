import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY Vercel/env me set nahi hai.' },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) {
      return NextResponse.json({ error: 'Photo required hai' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString('base64');

    const prompt = `
Extract accounting fields from this bill, UPI slip, or notebook photo for Maiya Jashoda Gauv Seva Trust.
Return ONLY valid JSON with these exact keys (no markdown, no explanation):
{
  "date": "YYYY-MM-DD or null",
  "category": "Fodder & Feed | Puja & Miscellaneous | Medical & Treatment | Staff Salary | Maintenance & Repairs | Electricity & Utility",
  "title": "short description of items",
  "amount": number or null,
  "payment_mode": "Cash | Personal Funds | UPI | Card | Cheque",
  "contributor_name": "name if Personal Funds (e.g. Mataji, Sushanto) or null",
  "bill_number": "bill/receipt/UTR ref or null"
}
Rules:
- If item is grass, chara, bhusa, fodder -> category = "Fodder & Feed".
- If item is dhoop, dhup, google dhoop, agarbatti, puja samagri -> category = "Puja & Miscellaneous".
- If payment source is unclear on a notebook/personal slip, set payment_mode to "Personal Funds" and contributor_name to "Sushanto".
`;

    const payload = JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: file.type || 'image/jpeg',
                data: base64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const endpoint =
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

    const isLegacyKey = apiKey.startsWith('AIza');
    const fetchUrl = isLegacyKey ? `${endpoint}?key=${apiKey}` : endpoint;

    let res = await fetch(fetchUrl, {
      method: 'POST',
      headers: isLegacyKey
        ? { 'Content-Type': 'application/json' }
        : {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
      body: payload,
    });

    if (!res.ok && !isLegacyKey) {
      res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: payload,
      });
    }

    const data = await res.json();
    if (!res.ok) {
      return NextResponse.json(
        { error: data?.error?.message || 'Gemini API error' },
        { status: 500 }
      );
    }

    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const cleanJson = rawText.replace(/```json|```/g, '').trim();
    const parsed = JSON.parse(cleanJson);

    return NextResponse.json({ ok: true, data: parsed });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Photo parse fail ho gaya' },
      { status: 500 }
    );
  }
}