import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

function buildAnalysisPrompt(userContext?: string): string {
  return `You are a gym exercise identification assistant. Analyze this photo of gym equipment and determine:

1. **Equipment type**: What kind of equipment is shown? (barbell, dumbbell, cable_machine, plate_loaded_machine, smith_machine, kettlebell, resistance_band, bodyweight, other)
2. **Weight**: What weight/resistance is set? Read the weight stack pin position, plate numbers, dumbbell markings, or any visible weight indicators. Return the number and unit (lbs or kg — infer from context/region if not explicit).
3. **Exercise**: What exercise is most likely being performed with this equipment setup? Consider the attachment type (rope, bar, handle), seat position, angle, and any other visible context clues.
4. **Confidence**: How confident are you in the exercise identification? (high/medium/low)
5. **Alternative exercises**: If confidence is medium or low, suggest 3-5 other exercises commonly performed with this equipment setup.

${userContext ? `Additional context from the user: "${userContext}"` : ''}

Respond in this exact JSON format and nothing else:
{
  "equipmentType": "cable_machine",
  "weight": 120,
  "weightUnit": "lbs",
  "exerciseName": "Lat Pulldown",
  "confidence": "high",
  "alternatives": ["Straight Arm Pulldown", "Close Grip Pulldown"],
  "reasoning": "Brief explanation of how you identified this"
}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { imageData, mediaType, userContext } = body;

    if (!imageData) {
      return NextResponse.json({ error: 'Image data is required' }, { status: 400 });
    }

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType || 'image/jpeg',
                data: imageData,
              },
            },
            {
              type: 'text',
              text: buildAnalysisPrompt(userContext),
            },
          ],
        },
      ],
    });

    const content = response.content[0];
    if (content.type !== 'text') {
      return NextResponse.json({ error: 'Unexpected response type' }, { status: 500 });
    }

    const text = content.text.trim();
    // Extract JSON from response (handle potential markdown code blocks)
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json({ error: 'Could not parse AI response' }, { status: 500 });
    }

    const result = JSON.parse(jsonMatch[0]);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Analysis error:', error);

    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 500 });
    }

    return NextResponse.json(
      { error: 'Analysis failed. Please try again.' },
      { status: 500 }
    );
  }
}
