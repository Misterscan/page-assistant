/**
 * api/openai.js
 * Thin wrapper around the OpenAI Chat Completions API.
 * Import only from the background service worker (ES module context).
 */

const API_URL = 'https://api.openai.com/v1/responses';
const DEFAULT_MODEL = 'gpt-6-luna';

/**
 * Call the OpenAI Responses API with a multi-turn conversation in Gemini content format.
 *
 * @param {object} params
 * @param {Array<{role: string, parts: Array<{text: string}>}>} params.contents
 * @param {string} params.systemInstruction
 * @param {string} params.apiKey OpenAI API key.
 * @param {string} [params.model]
 * @returns {Promise<{text: string, usage: object}>}
 * @throws {Error} Descriptive error for invalid input, HTTP failures, or empty responses.
 */
export async function callOpenAI({ contents, systemInstruction, apiKey, model = DEFAULT_MODEL }) {
  if (!apiKey) {
    throw new Error('An OpenAI API key is required.');
  }

  const input = contents.map(({ role, parts }) => ({
    role: role === 'model' ? 'assistant' : role,
    content: parts.map(part => part.text ?? '').join(''),
  }));

  let response;
  try {
    response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        instructions: systemInstruction,
        input,
        max_output_tokens: 2048,
      }),
    });
  } catch {
    throw new Error('Network error — check your internet connection.');
  }

  if (!response.ok) {
    let message = `OpenAI API error (HTTP ${response.status})`;
    try {
      const body = await response.json();
      if (body?.error?.message) message = body.error.message;
    } catch { /* ignore parse errors */ }
    throw new Error(message);
  }

  const data = await response.json();
  const text = data.output
    ?.filter(item => item.type === 'message')
    .flatMap(item => item.content ?? [])
    .filter(item => item.type === 'output_text')
    .map(item => item.text)
    .join('') ?? '';

  if (!text.trim()) {
    throw new Error('OpenAI returned an empty response. Try again.');
  }

  return {
    text,
    usage: data.usage ? {
      ...data.usage,
      totalTokenCount: data.usage.total_tokens ?? null,
    } : null,
  };
}