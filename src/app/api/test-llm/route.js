/**
 * Test endpoint to diagnose LLM connectivity.
 * GET /api/test-llm
 */
export async function GET() {
  const results = {
    timestamp: new Date().toISOString(),
    env: {
      ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY
        ? `${process.env.ANTHROPIC_API_KEY.slice(0, 12)}...${process.env.ANTHROPIC_API_KEY.slice(-4)}`
        : 'NOT SET',
      OPENAI_API_KEY: process.env.OPENAI_API_KEY ? 'SET' : 'NOT SET',
      OLLAMA_HOST: process.env.OLLAMA_HOST || 'NOT SET',
      OLLAMA_MODEL: process.env.OLLAMA_MODEL || 'NOT SET',
    },
    providers: {},
  };

  // Test Anthropic
  try {
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 50,
      messages: [{ role: 'user', content: 'Say hello in one word.' }],
    });

    const text =
      response.content?.[0]?.type === 'text'
        ? response.content[0].text
        : 'no text';

    results.providers.anthropic = {
      status: 'OK',
      model: 'claude-sonnet-4-20250514',
      response: text,
    };
  } catch (error) {
    results.providers.anthropic = {
      status: 'FAILED',
      error: error.message,
      type: error.constructor?.name,
      statusCode: error.status || error.statusCode || null,
    };
  }

  // Test OpenAI
  try {
    if (!process.env.OPENAI_API_KEY) {
      results.providers.openai = { status: 'SKIPPED', reason: 'No API key' };
    } else {
      const { default: OpenAI } = await import('openai');
      const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
      const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

      const response = await client.responses.create({
        model,
        input: 'Say hello in one word.',
        max_output_tokens: 50,
      });

      const text = response?.output_text || 'no text';
      results.providers.openai = { status: 'OK', model, response: text };
    }
  } catch (error) {
    results.providers.openai = {
      status: 'FAILED',
      error: error.message,
      type: error.constructor?.name,
    };
  }

  // Test Ollama
  try {
    const host = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';
    const model = process.env.OLLAMA_MODEL || 'qwen2.5:3b';

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);

    const response = await fetch(`${host}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        stream: false,
        messages: [{ role: 'user', content: 'Say hello in one word.' }],
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const body = await response.text();
      results.providers.ollama = {
        status: 'FAILED',
        error: `HTTP ${response.status}: ${body.slice(0, 200)}`,
      };
    } else {
      const data = await response.json();
      results.providers.ollama = {
        status: 'OK',
        model,
        response: data?.message?.content?.slice(0, 100) || 'no text',
      };
    }
  } catch (error) {
    results.providers.ollama = {
      status: 'FAILED',
      error: error.message,
      reason:
        error.name === 'AbortError'
          ? 'Ollama not running (connection timed out)'
          : 'Ollama not reachable',
    };
  }

  return Response.json(results, { status: 200 });
}
