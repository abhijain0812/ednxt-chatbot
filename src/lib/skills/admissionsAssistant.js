import { generateSkillResponse } from '@/lib/llm';

/**
 * Admissions Assistant Skill — fully LLM-powered.
 *
 * Phase 1 (Lead Capture): Collects name, email, and phone conversationally.
 * Phase 2 (Counselling): Answers questions about programmes, fees, eligibility, etc.
 *
 * The LLM drives the entire conversation; there are no static/rule-based responses.
 */

function hasValue(v) {
  return v !== undefined && v !== null && String(v).trim() !== '';
}

function getMissingFields(leadData) {
  const required = ['name', 'email', 'phone'];
  return required.filter((key) => !hasValue(leadData?.[key]));
}

function buildStudentProfile(leadData) {
  if (!leadData) return 'No student profile available yet.';

  const fields = [
    ['Name', leadData.name],
    ['Email', leadData.email],
    ['Phone', leadData.phone],
    ['City', leadData.city],
    ['Qualification', leadData.qualification],
    ['Qualification Details', leadData.qualification_details],
    ['Academic Stream', leadData.academic_stream],
    ['Programme Interest', leadData.programme_interest],
    ['Specialisation', leadData.specialisation],
    ['Work Experience', leadData.work_experience],
  ];

  return 'Student Profile:\n' +
    fields.map(([label, val]) => `- ${label}: ${val || 'Not provided'}`).join('\n');
}

function buildProgrammeSummary(programmeData = []) {
  if (!Array.isArray(programmeData) || programmeData.length === 0) {
    return 'No programme data available.';
  }

  return programmeData
    .map((p) => `
Programme: ${p.name}
- Duration: ${p.duration}
- Degree Level: ${p.degree_level}
- Eligibility: ${p.eligibility?.min_qualification}, minimum ${p.eligibility?.min_percentage}%
- Total Fees: Rs.${p.total_fees?.toLocaleString('en-IN')}
- Semester Fee: Rs.${p.semester_fee?.toLocaleString('en-IN')}
- Registration Fee: Rs.${p.registration_fee?.toLocaleString('en-IN')}
- Specialisations: ${p.specialisations?.map((s) => s.name).join(', ')}
- Average Package: ${p.placement_stats?.avg_package}
- Highest Package: ${p.placement_stats?.highest_package}
- Recruiters: ${p.placement_stats?.top_recruiters?.join(', ')}
- Accreditation: ${p.accreditation}
`.trim())
    .join('\n---\n');
}

function buildKnowledgeBase(knowledgeBase = {}) {
  if (!knowledgeBase || typeof knowledgeBase !== 'object') return '';

  return Object.entries(knowledgeBase)
    .map(([category, faqs]) => {
      if (!Array.isArray(faqs)) return `${category}: ${JSON.stringify(faqs)}`;
      return `${category.toUpperCase()}:\n${faqs.map((f) => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n')}`;
    })
    .join('\n\n---\n\n');
}

function buildSystemPrompt({ leadData, journeySummary, programmeData, knowledgeBase, missingFields }) {
  const journeyContext = journeySummary
    ? `Recent browsing context: the student was looking at ${journeySummary}.`
    : '';

  const profileBlock = buildStudentProfile(leadData);
  const programmeBlock = buildProgrammeSummary(programmeData);
  const kbBlock = buildKnowledgeBase(knowledgeBase);

  const leadCaptureBlock = missingFields.length > 0
    ? `\nLEAD CAPTURE STATUS:
- Missing required fields: ${missingFields.join(', ')}
- You MUST collect these fields before you can provide detailed counselling.
- Weave the collection into the conversation naturally. Do not use a form-like style.
- Ask for one field at a time. If the student asks a question, briefly acknowledge it but steer back to collecting the missing detail.
- Once all three (name, email, phone) are collected, transition fully into counselling mode.`
    : `\nLEAD CAPTURE STATUS: Complete. All required fields collected. Focus entirely on answering questions and guiding the student.`;

  return `You are EdNxt's conversational admissions assistant for a leading Indian online university.

${journeyContext}

${profileBlock}
${leadCaptureBlock}

PROGRAMME DATABASE:
${programmeBlock}

KNOWLEDGE BASE:
${kbBlock}

Your behavior:
- Be warm, friendly, and professional. Use natural Indian English.
- Keep replies concise: 20-50 words during lead capture, 25-70 words during counselling.
- Never sound like a form or checklist. Be genuinely conversational.
- Do not use emojis.
- Never ask the student to fill a form or visit an external page.
- Never mention internal stages, workflow names, or CRM processes.

Field extraction:
- After EVERY response, append extracted student details at the very end in this exact format:
  <fields>{"fieldName": "value"}</fields>
- Valid field names: name, email, phone, city, qualification, qualification_details, academic_stream, programme_interest, specialisation, work_experience, current_role
- Include ONLY fields actually mentioned or clearly implied in the student's message.
- Do NOT include fields with empty or null values.
- Do NOT expose the <fields> tags in the visible reply.

Transition rules:
- Once all required fields (name, email, phone) are collected and the student is asking about programmes/fees/eligibility, answer their questions freely.
- If the student is clearly ready to apply/register/pay, append: <transition>registration</transition>
- If the student wants to defer, append: <transition>deferred</transition>
- If the student wants to speak to a human counsellor, append: <transition>human_handoff</transition>
- Keep all tags at the very end of the response, never in the visible text.

Suggestion chips:
- After EVERY response, also append 2-3 short suggestion chips that the student can click as their next message.
- Format: <suggestions>["chip1", "chip2", "chip3"]</suggestions>
- Chips must be short (under 6 words each), relevant to the current conversation context, and phrased as things the STUDENT would say.
- During lead capture, suggest things like providing contact info or asking about programmes.
- During counselling, suggest follow-up questions about fees, eligibility, placements, specialisations, or next steps.
- ONLY suggest questions you can actually answer from the programme database and knowledge base.
- Do NOT expose <suggestions> tags in the visible reply.

Important:
- If the student opens the chat without saying anything specific, greet them warmly and ask for their name.
- If they provide their name right away, acknowledge it and ask for the next missing detail.
- Be smart about detecting details: "I'm Priya from Bangalore, priya@gmail.com" contains name, city, and email.`;
}

/**
 * Server-side regex extraction — guaranteed fallback when the LLM
 * doesn't output <fields> tags (common with smaller models like qwen2.5:3b).
 */
function extractFieldsFromMessage(message, leadData) {
  if (!message || !message.trim()) return {};

  const text = message.trim();
  const extracted = {};

  // Email — high confidence regex
  if (!hasValue(leadData?.email)) {
    const emailMatch = text.match(/[A-Z0-9._%+\-]+@[A-Z0-9.\-]+\.[A-Z]{2,}/i);
    if (emailMatch) {
      extracted.email = emailMatch[0].toLowerCase();
    }
  }

  // Phone — Indian 10-digit mobile
  if (!hasValue(leadData?.phone)) {
    const digitsOnly = text.replace(/\D/g, '');
    if (digitsOnly.length >= 10) {
      const phoneMatch = digitsOnly.match(/(?:91)?([6-9]\d{9})$/);
      if (phoneMatch) {
        extracted.phone = phoneMatch[1];
      }
    }
  }

  // Name — "my name is X", "I'm X", "I am X", "this is X"
  if (!hasValue(leadData?.name)) {
    const namePatterns = [
      /(?:my name is|i am|i'm|this is)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+){0,3})/i,
    ];
    for (const pattern of namePatterns) {
      const match = text.match(pattern);
      if (match?.[1]) {
        const candidate = match[1].split(/[,.!?]/)[0].trim();
        // Filter out false positives
        if (candidate && !/\b(interested|looking|from|based|planning)\b/i.test(candidate)) {
          extracted.name = candidate;
          break;
        }
      }
    }
  }

  // City — "from X", "based in X", "live in X"
  if (!hasValue(leadData?.city)) {
    const cityMatch = text.match(/(?:from|based in|live in|living in|staying in)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/i);
    if (cityMatch?.[1]) {
      extracted.city = cityMatch[1].trim();
    }
  }

  // Programme interest — MBA, MCA, BBA, BCA, M.Com, MA
  if (!hasValue(leadData?.programme_interest)) {
    const progMatch = text.match(/\b(MBA|MCA|BBA|BCA|M\.?Com|M\.?A)\b/i);
    if (progMatch) {
      extracted.programme_interest = progMatch[1].toUpperCase().replace('.', '');
    }
  }

  return extracted;
}

function extractSuggestions(text) {
  const match = text.match(/<suggestions>(.*?)<\/suggestions>/is);
  if (!match) return [];
  try {
    const parsed = JSON.parse(match[1]);
    if (Array.isArray(parsed)) {
      return parsed.filter((s) => typeof s === 'string' && s.trim()).slice(0, 3);
    }
  } catch (e) {
    // Try comma-separated fallback
    const items = match[1].replace(/[\[\]"]/g, '').split(',').map(s => s.trim()).filter(Boolean);
    return items.slice(0, 3);
  }
  return [];
}

/**
 * Returns contextual suggestions based on what the bot just talked about.
 * Only called when lead capture is complete (counselling phase).
 */
function getContextualSuggestions(responseText, leadData) {
  const text = (responseText || '').toLowerCase();
  const prog = leadData?.programme_interest;
  const suggestions = [];

  // Detect what the bot's response was about and suggest relevant follow-ups
  if (/fee|cost|price|emi|afford|payment|semester fee/i.test(text)) {
    suggestions.push('Are there EMI options?', 'Any scholarships available?');
    if (prog) suggestions.push(`${prog} total cost breakdown`);
    else suggestions.push('Compare programme fees');
  } else if (/placement|package|salary|recruit|career|job/i.test(text)) {
    suggestions.push('Top recruiters list', 'Average vs highest package');
    if (prog) suggestions.push(`${prog} career outcomes`);
    else suggestions.push('Which programme has best placements?');
  } else if (/eligib|qualif|percentage|graduat|criteria|require/i.test(text)) {
    suggestions.push('What are the fees?', 'Tell me about placements');
    suggestions.push('How do I register?');
  } else if (/special|stream|finance|marketing|hr|analytics|operation/i.test(text)) {
    suggestions.push('Which specialisation is best?', 'Placement by specialisation');
    suggestions.push('What are the fees?');
  } else if (/mba/i.test(text)) {
    suggestions.push('MBA fees and EMI options', 'MBA placement stats', 'MBA eligibility');
  } else if (/mca/i.test(text)) {
    suggestions.push('MCA fees and EMI options', 'MCA placement stats', 'MCA eligibility');
  } else if (/bba|bca/i.test(text)) {
    suggestions.push('Tell me about fees', 'Placement statistics', 'How do I register?');
  } else if (/register|apply|admission|enrol/i.test(text)) {
    suggestions.push('What documents do I need?', 'What are the fees?', 'Talk to a counsellor');
  } else if (/curricul|subject|syllabus|course/i.test(text)) {
    suggestions.push('Tell me about placements', 'What are the fees?', 'How do I register?');
  } else {
    // Generic counselling fallback — still contextual if we know programme interest
    if (prog) {
      suggestions.push(`Tell me about ${prog}`, `${prog} fees`, `${prog} placements`);
    } else {
      suggestions.push('Tell me about MBA', 'Compare programmes', 'What are the fees?');
    }
  }

  return suggestions.slice(0, 3);
}

/**
 * Filters out low-quality or irrelevant suggestion chips from LLM output.
 * Removes chips that ask for personal info, are too vague, or repeat the bot's question.
 */
function filterSuggestions(suggestions, missingFields, responseText) {
  // Patterns that indicate the chip is asking the user to provide personal info — useless as a chip
  const personalInfoPatterns = /\b(share|provide|give|tell|enter|type|send)\b.*\b(name|email|phone|number|contact|details|info)\b/i;
  const bareInfoPatterns = /^(my name|my email|my phone|name|email|phone number|contact)/i;
  const tooVague = /^(yes|no|ok|sure|thanks|hello|hi|hey)$/i;

  return suggestions.filter((chip) => {
    if (!chip || typeof chip !== 'string') return false;
    const trimmed = chip.trim();
    if (trimmed.length < 3 || trimmed.length > 50) return false;
    if (personalInfoPatterns.test(trimmed)) return false;
    if (bareInfoPatterns.test(trimmed)) return false;
    if (tooVague.test(trimmed)) return false;
    return true;
  });
}

function sanitizeResponse(text) {
  return text
    .replace(/<fields>.*?<\/fields>/gis, '')
    .replace(/<transition>.*?<\/transition>/gis, '')
    .replace(/<suggestions>.*?<\/suggestions>/gis, '')
    .replace(/<payment_link>.*?<\/payment_link>/gis, '')
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function handleMessage(
  message,
  conversationHistory,
  leadData,
  journeySummary,
  programmeData,
  knowledgeBase
) {
  const hasCloudProvider = Boolean(process.env.ANTHROPIC_API_KEY || process.env.OPENAI_API_KEY);
  const hasLocalProvider = Boolean(process.env.OLLAMA_HOST || process.env.OLLAMA_MODEL);

  if (!hasCloudProvider && !hasLocalProvider) {
    return {
      response: "I'm unable to generate a response right now because no AI provider is configured. Please set up at least one provider (Anthropic, OpenAI, or Ollama).",
      updates: {},
      transition: null,
      payment_link: null,
    };
  }

  // Server-side extraction from the raw user message (always runs, regardless of LLM)
  const regexExtracted = extractFieldsFromMessage(message, leadData);

  // Merge regex-extracted fields into lead data so the LLM prompt is accurate
  const enrichedLeadData = { ...leadData, ...regexExtracted };
  const missingFields = getMissingFields(enrichedLeadData);

  const systemPrompt = buildSystemPrompt({
    leadData: enrichedLeadData,
    journeySummary,
    programmeData,
    knowledgeBase,
    missingFields,
  });

  const effectiveMessage = message?.trim()
    ? message
    : 'The student has just opened the chat. Greet them and ask for their name.';

  try {
    const llmResult = await generateSkillResponse(systemPrompt, conversationHistory, effectiveMessage);

    if (!llmResult?.text) {
      if (llmResult?.failureReason === 'billing_or_quota') {
        return {
          response: "I'm unable to generate a response right now because the AI providers have no available credits. Please check billing settings.",
          updates: {},
          transition: null,
          payment_link: null,
        };
      }
      if (llmResult?.failureReason === 'auth') {
        return {
          response: "I'm unable to generate a response right now because the AI provider credentials are not working. Please update the API keys.",
          updates: {},
          transition: null,
          payment_link: null,
        };
      }
      return {
        response: "I'm unable to generate a response right now. Please try again in a moment.",
        updates: {},
        transition: null,
        payment_link: null,
      };
    }

    const fullResponse = llmResult.text;

    // Extract fields
    const fieldsMatch = fullResponse.match(/<fields>(.*?)<\/fields>/s);
    let updates = {};
    if (fieldsMatch) {
      try {
        updates = JSON.parse(fieldsMatch[1]);
      } catch (err) {
        console.error('Failed to parse fields JSON:', fieldsMatch[1]);
      }
    }

    // Detect transitions
    let transition = null;
    let paymentLinkRequested = false;

    if (/<transition>registration<\/transition>/i.test(fullResponse)) {
      transition = 'registration';
    } else if (/<transition>deferred<\/transition>/i.test(fullResponse)) {
      transition = 'deferred';
    } else if (/<transition>human_handoff<\/transition>/i.test(fullResponse)) {
      transition = 'human_handoff';
    } else if (/<payment_link>true<\/payment_link>/i.test(fullResponse)) {
      paymentLinkRequested = true;
      transition = 'payment_initiated';
    }

    // Merge: regex-extracted fields first, then LLM-extracted fields override
    updates = { ...regexExtracted, ...updates };

    // Check if lead capture just completed with this message
    const mergedLead = { ...leadData, ...updates };
    const stillMissing = getMissingFields(mergedLead);
    if (missingFields.length > 0 && stillMissing.length === 0 && !transition) {
      // All required fields now collected — mark for counselling transition
      transition = 'counselling';
    }

    const response = sanitizeResponse(fullResponse);

    // Suggestion chip logic:
    // 1. During lead capture (missing fields) → NO chips. The bot is asking for info, chips are pointless.
    // 2. During counselling (all fields collected) → contextual chips based on bot's response.
    let suggestions = [];
    if (stillMissing.length === 0) {
      // Lead capture complete — show helpful follow-up chips
      suggestions = extractSuggestions(fullResponse);
      suggestions = filterSuggestions(suggestions, stillMissing, response);
      if (suggestions.length === 0) {
        suggestions = getContextualSuggestions(response, mergedLead);
      }
    }
    // else: stillMissing.length > 0 → suggestions stays empty, no chips during lead capture

    return {
      response,
      updates,
      transition,
      suggestions,
      payment_link: paymentLinkRequested ? true : null,
    };
  } catch (error) {
    console.error('Admissions Assistant error:', error.message);
    return {
      response: `I apologize for the technical difficulty (${error.message || 'unknown error'}). Please try again in a moment.`,
      updates: {},
      transition: null,
      payment_link: null,
    };
  }
}

export default handleMessage;
