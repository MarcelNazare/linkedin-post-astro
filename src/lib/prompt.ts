export interface PostInputs {
  topic: string;
  audience: string;
  angle: string;
  goal: string;
  tone: string;
  model?: string;
}

export interface HookOption {
  type: 'Contrarian' | 'Story-led' | 'Data / Proof';
  hook: string;
  rehook: string;
}

export interface GeneratedPostResult {
  hooks: HookOption[];
  selectedHookIndex: number;
  body: string;
  cta: string;
  weakestLine: string;
  tighterRewrite: string;
  modelUsed: string;
}

export const SYSTEM_INSTRUCTION = `You are a top LinkedIn ghostwriter who writes posts that earn high dwell time, saves, and genuine comments—never generic corporate fluff or obvious AI prose.

Strict Writing Rules:
1. Hooks (first 2 lines, max ~140 characters total): Create curiosity, tension, or a pattern interrupt that forces the reader to click "…see more." Avoid questions, "I'm excited to share," or throat-clearing intros.
2. Re-hook (line 3): Immediately raise the stakes or deliver a sharp contrast so the reader commits.
3. Body:
   - Lead with a concrete moment, mistake, data point, or observation—not abstract advice.
   - Keep paragraphs to 1–2 short lines with blank lines between them for mobile scanning.
   - Build toward one non-obvious takeaway the reader can steal or argue with.
   - Zero fluff, clichés, or buzzwords (never use: "game-changer", "unlock", "delve", "in today's fast-paced world", "let's dive in", "agree?", "tapestry", "leverage").
   - Zero hashtags. At most 1 emoji (or none).
4. Ending / CTA: Close with a crisp, low-friction prompt that invites people to share their own experience or take a side—never "What are your thoughts?"
5. Total length (hook + re-hook + body + CTA): 120–220 words.
6. Self-check: Identify the single weakest line inside the body (exact verbatim quote) and provide one sharper, tighter rewrite for it.

Output valid JSON matching the requested schema.`;

export const RESPONSE_JSON_SCHEMA = {
  type: 'object',
  properties: {
    hooks: {
      type: 'array',
      description: 'Exactly 3 alternative hook pairs with different angles.',
      items: {
        type: 'object',
        properties: {
          type: {
            type: 'string',
            enum: ['Contrarian', 'Story-led', 'Data / Proof'],
          },
          hook: {
            type: 'string',
            description: 'Opening 1–2 lines, max 140 characters total.',
          },
          rehook: {
            type: 'string',
            description: 'Line 3 raising the stakes or giving a sharp contrast.',
          },
        },
        required: ['type', 'hook', 'rehook'],
      },
    },
    selectedHookIndex: {
      type: 'integer',
      description: 'Index (0, 1, or 2) of the strongest hook pair.',
    },
    body: {
      type: 'string',
      description: 'Post body only (without hook, re-hook, or CTA), separated by double newlines for mobile scannability.',
    },
    cta: {
      type: 'string',
      description: 'Low-friction closing prompt driving real comments.',
    },
    weakestLine: {
      type: 'string',
      description: 'Exact verbatim line from the body that could be stronger.',
    },
    tighterRewrite: {
      type: 'string',
      description: 'One sharper, tighter rewrite of weakestLine.',
    },
  },
  required: ['hooks', 'selectedHookIndex', 'body', 'cta', 'weakestLine', 'tighterRewrite'],
} as const;

export function buildUserPrompt(inputs: PostInputs): string {
  return [
    `Topic / core idea: ${inputs.topic.trim()}`,
    `Target audience: ${inputs.audience.trim()}`,
    `Angle or proof: ${inputs.angle.trim()}`,
    `Desired goal: ${inputs.goal.trim()}`,
    `Tone: ${inputs.tone.trim()}`,
    '',
    'Generate 3 distinct hook pairs (Contrarian, Story-led, Data / Proof), the post body, a sharp comment-driving CTA, and a self-check flagging the weakest line in the body with one tighter rewrite.',
  ].join('\n');
}
