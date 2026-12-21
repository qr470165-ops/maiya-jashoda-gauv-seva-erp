import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GROQ_API_KEY Vercel/env me set nahi hai.' },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) {
      return NextResponse.json({ error: 'Photo required hai' }, { status: 400 });
    }

    // Groq base64 image limit 4MB hai
    if (file.size > 4 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'Photo 4MB se badi hai. Thodi chhoti/WhatsApp-compressed photo upload karein.' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString('base64');
    const mimeType = file.type || 'image/jpeg';

    const prompt = `
Extract accounting fields from this bill, UPI slip, or handwritten notebook photo (may be in Gujarati, Hindi, or English) for Maiya Jashoda Gauv Seva Trust.
Return ONLY valid JSON with these exact keys (no markdown, no explanation):
{
  "date": "YYYY-MM-DD or null",
  "category": "Fodder & Feed | Puja & Miscellaneous | Medical & Treatment | Staff Salary | Maintenance & Repairs | Electricity & Utility",
  "title": "short English/Hinglish description of items",
  "amount": number or null,
  "payment_mode": "Cash | Personal Funds | UPI | Card | Cheque",
  "contributor_name": "name if Personal Funds (e.g. Mataji, Sushanto) or null",
  "bill_number": "bill/receipt/UTR ref or null"
}
Rules:
- If item is grass, chara, ghaas, bhusa, fodder, khol, papdi -> category = "Fodder & Feed".
- If item is dhoop, dhup, google dhoop, agarbatti, puja samagri -> category = "Puja & Miscellaneous".
- If payment source is unclear on a notebook/personal slip, set payment_mode to "Personal Funds" and contributor_name to "Sushanto".
`;

    const models = [
      'qwen/qwen3.8-27b',
      'meta-llama/llama-4-scout-17b-16e-instruct',
    ];

    let data: any = null;
    let lastError = 'Groq API error';

    for (const model of models) {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0,
          response_format: { type: 'json_object' },
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: prompt },
                {
                  type: 'image_url',
                  image_url: { url: `data:${mimeType};base64,${base64}` },
                },
              ],
            },
          ],
        }),
      });

      const json = await res.json();
      if (res.ok) {
        data = json;
        break;
      }
      lastError = json?.error?.message || lastError;
    }

    if (!data) {
      return NextResponse.json({ error: lastError }, { status: 500 });
    }

    const rawText = data?.choices?.[0]?.message?.content || '{}';
    const cleanJson = rawText
      .replace(/<think>[\s\S]*?<\/think>/g, '')
      .replace(/```json|```/g, '')
      .trim();
    const parsed = JSON.parse(cleanJson);

    return NextResponse.json({ ok: true, data: parsed });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Photo parse fail ho gaya' },
      { status: 500 }
    );
  }
}