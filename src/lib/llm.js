import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';

const anthropicClient = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;

const openaiClient = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

let anthropicAvailable = true;
let openaiAvailable = true;
let ollamaAvailable = true;

const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514';
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-5-mini';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5:3b';
const OLLAMA_HOST = process.env.OLLAMA_HOST || 'http://127.0.0.1:11434';

function buildOpenAIInput(conversationHistory = [], message = '') {
  const transcript = conversationHistory
    .map((entry) => {
      const role = entry.role === 'assistant' ? 'Assistant' : 'User';
      return `${role}: ${entry.content}`;
    })
    .join('\n');

  if (message?.trim()) {
    return `${transcript}\nUser: ${message.trim()}`.trim();
  }

  return `${transcript}\nUser has opened the chat and is waiting for your first message.`.trim();
}

function extractOpenAIText(response) {
  if (response?.output_text) {
    return response.output_text;
  }

  const texts = [];
  for (const item of response?.output || []) {
    for (const content of item?.content || []) {
      if (content?.type === 'output_text' && content?.text) {
        texts.push(content.text);
      }
    }
  }

  return texts.join('\n').trim();
}

function shouldDisableProvider(error) {
  return /(credit balance|insufficient|quota|billing|api key|authentication|unauthorized|invalid_api_key)/i.test(
    error?.message || ''
  );
}

function classifyProviderError(error) {
  const message = error?.message || '';

  if (/(credit balance|insufficient|quota|billing)/i.test(message)) {
    return 'billing_or_quota';
  }

  if (/(api key|authentication|unauthorized|invalid_api_key)/i.test(message)) {
    return 'auth';
  }

  return 'temporary';
}

function classifyOllamaError(status, bodyText = '') {
  const message = `${status} ${bodyText}`;

  if (/model .* not found|not found/i.test(message)) {
    return 'missing_model';
  }

  if (/connection refused|fetch failed|econnrefused|network/i.test(message)) {
    return 'temporary';
  }

  return 'temporary';
}

async function tryAnthropic(systemPrompt, conversationHistory, message) {
  if (!anthropicClient || !anthropicAvailable) {
    return null;
  }

  try {
    const response = await anthropicClient.messages.create({
      model: ANTHROPIC_MODEL,
      max_tokens: 1024,
      system: systemPrompt,
      messages: [
        ...conversationHistory,
        { role: 'user', content: message },
      ],
    });

    const text = response.content[0]?.type === 'text' ? response.content[0].text : '';
    return text ? { provider: 'anthropic', text } : null;
  } catch (error) {
    console.error('Anthropic provider error:', error.message);
    if (shouldDisableProvider(error)) {
      anthropicAvailable = false;
    }
    return {
      provider: 'anthropic',
      text: null,
      errorType: classifyProviderError(error),
      errorMessage: error.message,
    };
  }
}

async function tryOpenAI(systemPrompt, conversationHistory, message) {
  if (!openaiClient || !openaiAvailable) {
    return null;
  }

  try {
    const response = await openaiClient.responses.create({
      model: OPENAI_MODEL,
      instructions: systemPrompt,
      input: buildOpenAIInput(conversationHistory, message),
      max_output_tokens: 1024,
    });

    const text = extractOpenAIText(response);
    return text ? { provider: 'openai', text } : null;
  } catch (error) {
    console.error('OpenAI provider error:', error.message);
    if (shouldDisableProvider(error)) {
      openaiAvailable = false;
    }
    return {
      provider: 'openai',
      text: null,
      errorType: classifyProviderError(error),
      errorMessage: error.message,
    };
  }
}

async function tryOllama(systemPrompt, conversationHistory, message) {
  if (!ollamaAvailable) {
    return null;
  }

  try {
    const response = await fetch(`${OLLAMA_HOST}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        stream: false,
        messages: [
          { role: 'system', content: systemPrompt },
          ...conversationHistory,
          { role: 'user', content: message },
        ],
      }),
    });

    const bodyText = await response.text();

    if (!response.ok) {
      const errorType = classifyOllamaError(response.status, bodyText);
      if (errorType === 'missing_model') {
        ollamaAvailable = false;
      }
      return {
        provider: 'ollama',
        text: null,
        errorType,
        errorMessage: bodyText,
      };
    }

    const data = JSON.parse(bodyText);
    const text = data?.message?.content?.trim() || '';
    return text ? { provider: 'ollama', text } : null;
  } catch (error) {
    console.error('Ollama provider error:', error.message);
    return {
      provider: 'ollama',
      text: null,
      errorType: 'temporary',
      errorMessage: error.message,
    };
  }
}

export async function generateSkillResponse(systemPrompt, conversationHistory, message) {
  // Clean history to only include role & content (DB rows may have extra fields)
  const cleanHistory = conversationHistory
    .filter((m) => m.role && m.content)
    .map((m) => ({ role: String(m.role), content: String(m.content) }));

  // Replace raw conversationHistory with cleaned version for all providers
  conversationHistory = cleanHistory;

  const failures = [];

  // Priority: Anthropic (Claude) → OpenAI → Ollama (local fallback)
  const anthropicResult = await tryAnthropic(systemPrompt, conversationHistory, message);
  if (anthropicResult) {
    if (anthropicResult.text) {
      return anthropicResult;
    }
    failures.push(anthropicResult);
  }

  const openaiResult = await tryOpenAI(systemPrompt, conversationHistory, message);
  if (openaiResult) {
    if (openaiResult.text) {
      return openaiResult;
    }
    failures.push(openaiResult);
  }

  const ollamaResult = await tryOllama(systemPrompt, conversationHistory, message);
  if (ollamaResult) {
    if (ollamaResult.text) {
      return ollamaResult;
    }
    failures.push(ollamaResult);
  }

  if (failures.length > 0) {
    const failureTypes = new Set(failures.map((failure) => failure.errorType));
    return {
      text: null,
      provider: null,
      failureReason:
        failureTypes.size === 1 && (failureTypes.has('billing_or_quota') || failureTypes.has('auth'))
          ? [...failureTypes][0]
          : 'temporary',
      failures,
    };
  }

  return null;
}
