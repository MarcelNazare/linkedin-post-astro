import type { APIRoute } from 'astro';
import { GoogleGenAI } from '@google/genai';
import {
  SYSTEM_INSTRUCTION,
  RESPONSE_JSON_SCHEMA,
  buildUserPrompt,
  type PostInputs,
} from '../../lib/prompt';

export const prerender = false;

const ALLOWED_MODELS = new Set([
  'gemini-3.6-flash',
  'gemini-3.5-flash', // Deprecated by Google; auto-routed to gemini-3.6-flash
  'gemini-3.5-flash-lite',
]);

export const POST: APIRoute = async ({ request }) => {
  const apiKey = import.meta.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({
        error: 'GEMINI_API_KEY is missing. Copy .env.example to .env and add your Google AI Studio key.',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }

  let inputs: PostInputs;
  try {
    inputs = await request.json();
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON request body.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (!inputs.topic?.trim() || !inputs.audience?.trim()) {
    return new Response(
      JSON.stringify({ error: 'Topic and target audience are required.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }

  const defaultModel =
    import.meta.env.GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-3.6-flash';
  const requestedModel =
    inputs.model && ALLOWED_MODELS.has(inputs.model) ? inputs.model : defaultModel;

  try {
    const ai = new GoogleGenAI({ apiKey });

    // Note: temperature, top_p, and top_k are deprecated on Gemini 3.5+/3.6+ Flash models
    // and intentionally omitted.
    const response = await ai.models.generateContent({
      model: requestedModel,
      contents: buildUserPrompt({
        topic: inputs.topic,
        audience: inputs.audience,
        angle: inputs.angle || 'A candid, practical observation from real work.',
        goal: inputs.goal || 'Comments',
        tone: inputs.tone || 'Blunt & conversational',
      }),
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseJsonSchema: RESPONSE_JSON_SCHEMA,
      },
    });

    if (!response.text) {
      throw new Error('Empty response returned from Gemini API.');
    }

    const parsed = JSON.parse(response.text);
    return new Response(
      JSON.stringify({
        ...parsed,
        modelUsed: requestedModel,
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to generate post.';
    return new Response(JSON.stringify({ error: message }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
