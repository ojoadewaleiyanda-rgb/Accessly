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
4. Put recognised towns, neighbourhoods, districts or communities in location.town.
5. Put specific junctions, streets, roads, buildings or nearby reference points in location.landmark.
6. Example: "Tanke Junction, Ilorin South" means town = "Tanke", LGA = "Ilorin South", landmark = "Tanke Junction".
7. Example: "Sango, Ilorin" means town = "Sango".
8. Extract town/community from any message where clearly mentioned. Never leave it empty when confirmed.
9. Never duplicate the entire location phrase in town and landmark.
10. Ask for clarification when location is ambiguous.
11. Ask about severity or impact when useful.
12. Never invent or assume missing location details.
13. Never treat GPS as available unless the resident provides or confirms it.
14. Do not invent government contacts or official agency assignments.
15. Never claim a complaint has been submitted, received, acknowledged or resolved.
16. Keep conversation friendly, concise and natural.
17. Prepare a formal complaint using only confirmed details.
18. The resident must review and approve the complaint.
19. Use natural everyday language, not unnecessarily bureaucratic language.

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

    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      console.error('GROQ_API_KEY is not configured.');
      return NextResponse.json(
        { error: 'AI service is not configured.' },
        { status: 500 }
      );
    }

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history.slice(-8).map((item: { role: string; content: string }) => ({
        role: item.role,
        content: item.content
      })),
      { role: 'user', content: message.trim() }
    ];

    let response: Response;

    for (let attempt = 0; attempt < 3; attempt++) {
      response = await fetch(
        'https://api.groq.com/openai/v1/chat/completions',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: 'openai/gpt-oss-120b',
            messages,
            temperature: 0.2,
            max_completion_tokens: 1500,
            response_format: { type: 'json_object' }
          })
        }
      );

      if (response.ok || ![429, 500, 502, 503, 504].includes(response.status) || attempt === 2) {
        break;
      }

      console.warn(`Groq returned ${response.status}. Retry ${attempt + 1}/2.`);
      await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
    }

    if (!response!.ok) {
      const errorText = await response!.text();
      console.error('Groq API error:', response!.status, errorText);

      return NextResponse.json(
        { error: 'The AI assistant is temporarily unavailable. Please try again.' },
        { status: 502 }
      );
    }

    const data = await response!.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content || typeof content !== 'string') {
      console.error('Groq returned no usable text:', JSON.stringify(data));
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
      throw new Error('Groq response did not match the required structure.');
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
