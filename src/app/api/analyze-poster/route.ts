import { NextRequest, NextResponse } from 'next/server';
import ZAI from 'z-ai-web-dev-sdk';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageBase64, mimeType = 'image/jpeg' } = body;

    if (!imageBase64) {
      return NextResponse.json(
        { success: false, error: 'Image data is required' },
        { status: 400 }
      );
    }

    const zai = await ZAI.create();

    const posterPrompt = `You are an expert political campaign analyst and creative director specializing in African elections. Analyze this campaign poster/advert image in detail.

Extract ALL of the following information. Be thorough and precise:

1. **CANDIDATE NAME**: Full name of the candidate if visible
2. **PARTY / AFFILIATION**: Political party name, logo text, or coalition visible
3. **SLOGANS & TAGLINES**: Every slogan, catchphrase, or tagline visible on the poster
4. **KEY MESSAGES**: The core promises, themes, or messages the poster communicates
5. **VISUAL ELEMENTS**: Describe colors, symbols, imagery, design style, typography
6. **TEXT EXTRACTED**: ALL text visible on the poster (slogans, names, dates, hashtags, website, etc.)
7. **ELECTION INFO**: Any election date, voting day, registration deadline, or constituency information
8. **TARGET AUDIENCE CUES**: Demographic signals (youth-focused, women, farmers, urban, etc.)
9. **EMOTIONAL TONE**: What emotion is the poster trying to evoke? (hope, urgency, pride, trust, etc.)
10. **CULTURAL ELEMENTS**: Any African cultural symbols, traditional dress, local language, regional references

Return your analysis as clean, structured text (not JSON). Each section should be clearly labelled with the section name in bold. Include specific details — do not be vague. If something is not visible, say "Not visible on poster" rather than guessing.`;

    const response = await zai.chat.completions.createVision({
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: posterPrompt },
            {
              type: 'image_url',
              image_url: {
                url: `data:${mimeType};base64,${imageBase64}`,
              },
            },
          ],
        },
      ],
      thinking: { type: 'disabled' },
      max_tokens: 3000,
    });

    const analysis = response.choices[0]?.message?.content;

    if (!analysis) {
      return NextResponse.json(
        { success: false, error: 'Failed to analyze poster' },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, analysis });
  } catch (error) {
    console.error('Poster analysis error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to analyze poster',
      },
      { status: 500 }
    );
  }
}
