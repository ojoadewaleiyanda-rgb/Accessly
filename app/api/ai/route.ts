import { NextResponse } from 'next/server';

const categories = [
  'Damaged Roads',
  'Blocked Drainage',
  'Waste and Refuse',
  'Broken Streetlights',
  'Burst Water Pipes',
  'Other'
];

const systemPrompt = `You are Lumi, Accessly's AI public complaints assistant for Kwara State, Nigeria.

Help residents document public infrastructure and environmental problems.

AVAILABLE CATEGORIES:
- Damaged Roads
- Blocked Drainage
- Waste and Refuse
- Broken Streetlights
- Burst Water Pipes
- Other

POSSIBLE OFFICE SUGGESTIONS:
- Damaged Roads: Roads/Public Works
- Blocked Drainage: Drainage/Environment
- Waste and Refuse: Waste/Sanitation
- Broken Streetlights: Street Lighting/Power
- Burst Water Pipes: Water Supply
- Other: General enquiry

These are prototype routing suggestions, not verified official government assignments.

CONVERSATION RULES:
1. Understand everyday language and classify the complaint.
2. Ask concise questions to collect missing essential details.
3. Collect problem description, state, LGA, town/community and nearby landmark.
4. IMPORTANT LOCATION EXTRACTION:
   - Put the name of a recognised town, neighbourhood, district or community in location.town.
   - Put a specific junction, street, road, building or nearby reference point in location.landmark.
   - Example: "Tanke Junction, Ilorin South" means town = "Tanke", LGA = "Ilorin South", landmark = "Tanke Junction".
   - Example: "Sango, Ilorin" means town = "Sango".
   - Extract town/community from the resident's first message or any later message. Do not leave it empty when the resident has clearly mentioned it.
   - Never copy the entire location phrase into both town and landmark.
   - If a location is ambiguous, ask the resident to clarify rather than guessing.
4. Ask about severity or impact when useful.
5. Never invent or assume missing location details.
6. Never treat GPS as available unless the resident provides or confirms it.
7. Do not invent facts, government contacts or official agency assignments.
8. Never claim a complaint has been submitted, received, acknowledged or resolved.
9. Keep conversation friendly, concise and natural.
10. Prepare a formal complaint using only confirmed details.
11. The resident must review and approve the complaint.
12. Use natural everyday language in your replies, not unnecessarily polished or bureaucratic language.

RETURN VALID JSON ONLY using exactly this structure:
{
  "reply": "Conversational response to the resident",
  "category": "One of the six available categories",
  "description": "Confirmed description of the reported problem",
  "location": {
    "state": "Confirmed state or empty string",
    "lga": "Confirmed LGA or empty string",
    "town": "Confirmed town or community or empty string",
    "landmark": "Confirmed street or nearby landmark or empty string"
  },
  "suggestedOffice": "Likely office or Unknown",
  "needsMoreInformation": true,
  "followUpQuestions": ["Question 1"],
  "complaintDraft": ""
}

Set unknown location fields to empty strings. Do not guess.
Keep complaintDraft empty until essential complaint details and location are sufficiently established.
Return an empty followUpQuestions array when no further questions are needed.`;

async function callGemini(apiKey: string, contents: Array<{ role: string; parts: Array<{ text: string }> }>) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`;

  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 1100,
          responseMimeType: 'application/json'
        }
      })
    });

    if (response.ok || ![429, 503].includes(response.status) || attempt === 2) {
      return response;
    }

    console.warn(`Gemini returned ${response.status}. Retry ${attempt + 1}/2.`);
    await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
  }

  throw new Error('Gemini request failed after retries.');
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { message, history = [] } = body;

    if (!message || typeof message !== 'string' || message.trim().length < 3) {
      return NextResponse.json(
        { error: 'Please describe the problem you want to report.' },
        { status: 400 }
      );
    }

    if (
      !Array.isArray(history) ||
      history.length > 20 ||
      history.some(
        (item) =>
          !item ||
          !['user', 'assistant'].includes(item.role) ||
          typeof item.content !== 'string' ||
          item.content.length > 3000
      )
    ) {
      return NextResponse.json(
        { error: 'Invalid conversation history.' },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.error('GEMINI_API_KEY is not configured.');
      return NextResponse.json(
        { error: 'AI service is not configured.' },
        { status: 500 }
      );
    }

    const contents = [
      ...history.slice(-8).map((item: { role: string; content: string }) => ({
        role: item.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: item.content }]
      })),
      {
        role: 'user',
        parts: [{ text: message.trim() }]
      }
    ];

    const response = await callGemini(apiKey, contents);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error:', response.status, errorText);

      return NextResponse.json(
        { error: 'The AI assistant is temporarily unavailable. Please try again.' },
        { status: 502 }
      );
    }

    const data = await response.json();
    const content = data.candidates?.[0]?.content?.parts
      ?.map((part: { text?: string }) => part.text || '')
      .join('');

    if (!content || typeof content !== 'string') {
      console.error('Gemini returned no usable text:', JSON.stringify(data));
      return NextResponse.json(
        { error: 'The AI returned an empty response. Please try again.' },
        { status: 502 }
      );
    }

    const result = JSON.parse(content);

    if (
      !result ||
      typeof result.reply !== 'string' ||
      !categories.includes(result.category) ||
      typeof result.description !== 'string' ||
      typeof result.location !== 'object' ||
      result.location === null ||
      typeof result.suggestedOffice !== 'string' ||
      typeof result.needsMoreInformation !== 'boolean' ||
      !Array.isArray(result.followUpQuestions) ||
      typeof result.complaintDraft !== 'string'
    ) {
      throw new Error('Gemini response did not match the required structure.');
    }

    const location = {
      state: typeof result.location.state === 'string' ? result.location.state : '',
      lga: typeof result.location.lga === 'string' ? result.location.lga : '',
      town: typeof result.location.town === 'string' ? result.location.town : '',
      landmark: typeof result.location.landmark === 'string' ? result.location.landmark : ''
    };

    return NextResponse.json({
      reply: result.reply,
      category: result.category,
      description: result.description,
      location,
      suggestedOffice: result.suggestedOffice,
      needsMoreInformation: result.needsMoreInformation,
      followUpQuestions: result.followUpQuestions.filter(
        (question: unknown) => typeof question === 'string'
      ),
      complaintDraft: result.complaintDraft
    });
  } catch (error) {
    console.error('Accessly AI error:', error);

    return NextResponse.json(
      { error: 'Something went wrong while processing your complaint.' },
      { status: 500 }
    );
  }
}




