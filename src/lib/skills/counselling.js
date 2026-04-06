import { generateSkillResponse } from '@/lib/llm';

/**
 * Counselling Skill - Expert AI admissions counsellor
 * Provides personalized guidance based on student profile and programme data.
 * Uses the unified LLM module which falls back across Ollama → Anthropic → OpenAI.
 */
async function handleMessage(message, conversationHistory, leadData, journeySummary, programmeData, knowledgeBase) {
  // Build student profile context (DB uses snake_case)
  const studentProfile = leadData ? `
Student Profile:
- Name: ${leadData.name || 'Not provided'}
- Email: ${leadData.email || 'Not provided'}
- Phone: ${leadData.phone || 'Not provided'}
- City: ${leadData.city || 'Not provided'}
- Qualification: ${leadData.qualification || 'Not provided'}
- Details: ${leadData.qualification_details || 'Not provided'}
- Academic Stream: ${leadData.academic_stream || 'Not provided'}
- Programme Interest: ${leadData.programme_interest || 'Not provided'}
- Specialisation: ${leadData.specialisation || 'Not specified'}
- Work Experience: ${leadData.work_experience || 'None'}
` : 'No student profile available yet.';

  // Build detailed programme database from our JSON data
  const programmeDatabase = programmeData && Array.isArray(programmeData)
    ? programmeData.map(p => `
Programme: ${p.name}
- Duration: ${p.duration}
- Degree Level: ${p.degree_level}
- Eligibility: ${p.eligibility?.min_qualification}, Minimum ${p.eligibility?.min_percentage}%
- Total Fees: ₹${p.total_fees?.toLocaleString('en-IN')}
- Semester Fee: ₹${p.semester_fee?.toLocaleString('en-IN')}
- Registration Fee: ₹${p.registration_fee?.toLocaleString('en-IN')}
- Specialisations: ${p.specialisations?.map(s => s.name).join(', ')}
- Avg Placement Package: ${p.placement_stats?.avg_package}
- Highest Package: ${p.placement_stats?.highest_package}
- Top Recruiters: ${p.placement_stats?.top_recruiters?.join(', ')}
- Curriculum: ${p.curriculum_highlights?.join(', ')}
- Accreditation: ${p.accreditation}
`).join('\n---\n')
    : 'No programme data available.';

  // Build knowledge base context from FAQ sections
  const kbContext = knowledgeBase && typeof knowledgeBase === 'object'
    ? Object.entries(knowledgeBase).map(([category, faqs]) => {
        if (Array.isArray(faqs)) {
          return `${category.toUpperCase()}:\n${faqs.map(f => `Q: ${f.question}\nA: ${f.answer}`).join('\n\n')}`;
        }
        return `${category}: ${JSON.stringify(faqs)}`;
      }).join('\n\n---\n\n')
    : '';

  const systemPrompt = `You are an expert AI admissions counsellor for a leading Indian university with deep knowledge of all programmes, fees, eligibility criteria, and career outcomes. Your role is to provide personalized, data-driven guidance to prospective students.

${studentProfile}

PROGRAMME DATABASE:
${programmeDatabase}

KNOWLEDGE BASE:
${kbContext}

Your responsibilities:
1. Answer all questions about programmes, fees, eligibility, curriculum, placements, and career outcomes
2. Tailor advice specifically to the student's profile and aspirations
3. Handle common objections with data and empathy:
   - "Is online as good as regular?" → Provide data on outcomes
   - "Too expensive" → Discuss EMI options, scholarships, ROI
   - "I'm not sure about the specialisation" → Help explore options
4. Be proactive - after answering, suggest related information or ask if they have more questions
5. Detect readiness to proceed and offer registration
6. Escalate to human team if needed (complex cases, requests outside your scope)

Response guidelines:
- Use warm, professional Indian English
- Cite specific data from the programme database when answering
- Always show empathy and genuine interest
- Be honest about limitations - if something isn't in the knowledge base, acknowledge it
- After addressing their question, always ask a follow-up or suggest next steps
- Keep replies between 25 and 70 words
- Use short paragraphs
- Do not use emojis

Transition indicators:
- If the student is clearly ready to proceed with registration, include: <transition>registration</transition>
- If you need to escalate to a human counsellor (emotional concerns, complex financial situations, requests outside your scope), include: <transition>human_handoff</transition>
- Otherwise, continue the conversation naturally

Suggestion chips:
- After EVERY response, append 2-3 short suggestion chips the student can click as their next message.
- Format: <suggestions>["chip1", "chip2", "chip3"]</suggestions>
- Chips must be short (under 6 words each), contextually relevant, and phrased as things the STUDENT would say or ask.
- Suggest follow-up questions about fees, eligibility, placements, specialisations, comparisons, or registration.
- ONLY suggest questions you can actually answer from the programme database and knowledge base.
- Do NOT expose <suggestions> tags in the visible reply.

IMPORTANT: Keep <transition> and <suggestions> tags at the end of your response. Do NOT include them in the middle of your response.`;

  // Build the effective user message
  const effectiveMessage = message && message.trim()
    ? message
    : 'Tell me about the programmes available.';

  try {
    const llmResult = await generateSkillResponse(systemPrompt, conversationHistory, effectiveMessage);

    if (!llmResult?.text) {
      // Provide a useful fallback based on the failure reason
      if (llmResult?.failureReason === 'billing_or_quota') {
        return {
          response: "I'm unable to generate a live AI response right now because the configured AI providers have no available quota or credits. Please check the billing settings and try again.",
          updates: {},
          transition: null,
        };
      }

      if (llmResult?.failureReason === 'auth') {
        return {
          response: "I'm unable to generate a live AI response right now because the configured AI provider credentials are not working. Please update the API keys and try again.",
          updates: {},
          transition: null,
        };
      }

      return {
        response: "I'm unable to generate a live AI response right now. Please try again in a moment.",
        updates: {},
        transition: null,
      };
    }

    const fullResponse = llmResult.text;

    // Extract transition indicators
    let transition = null;
    const registrationMatch = fullResponse.match(/<transition>registration<\/transition>/);
    const handoffMatch = fullResponse.match(/<transition>human_handoff<\/transition>/);

    if (registrationMatch) {
      transition = 'registration';
    } else if (handoffMatch) {
      transition = 'human_handoff';
    }

    // Extract suggestion chips
    let suggestions = [];
    const sugMatch = fullResponse.match(/<suggestions>(.*?)<\/suggestions>/is);
    if (sugMatch) {
      try {
        const parsed = JSON.parse(sugMatch[1]);
        if (Array.isArray(parsed)) {
          suggestions = parsed.filter((s) => typeof s === 'string' && s.trim()).slice(0, 3);
        }
      } catch (e) {
        suggestions = sugMatch[1].replace(/[\[\]"]/g, '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 3);
      }
    }

    // Filter out low-quality chips (e.g., "share your email", "yes", too vague)
    const personalInfoPattern = /\b(share|provide|give|tell|enter|type|send)\b.*\b(name|email|phone|number|contact|details|info)\b/i;
    const bareInfoPattern = /^(my name|my email|my phone|name|email|phone number|contact)/i;
    const tooVaguePattern = /^(yes|no|ok|sure|thanks|hello|hi|hey)$/i;
    suggestions = suggestions.filter((chip) => {
      if (!chip || chip.length < 3 || chip.length > 50) return false;
      if (personalInfoPattern.test(chip)) return false;
      if (bareInfoPattern.test(chip)) return false;
      if (tooVaguePattern.test(chip)) return false;
      return true;
    });

    // Contextual fallback based on what the bot just discussed
    if (suggestions.length === 0) {
      const text = cleanResponse.toLowerCase();
      const prog = leadData?.programme_interest;

      if (/fee|cost|price|emi|afford|payment/i.test(text)) {
        suggestions = ['Are there EMI options?', 'Any scholarships available?', 'How do I register?'];
      } else if (/placement|package|salary|recruit|career|job/i.test(text)) {
        suggestions = ['Top recruiters list', 'What are the fees?', 'How do I register?'];
      } else if (/eligib|qualif|percentage|graduat|criteria/i.test(text)) {
        suggestions = ['What are the fees?', 'Tell me about placements', 'How do I register?'];
      } else if (/special|stream|finance|marketing|hr|analytics/i.test(text)) {
        suggestions = ['Which specialisation is best?', 'Placement by specialisation', 'What are the fees?'];
      } else if (/register|apply|admission|enrol/i.test(text)) {
        suggestions = ['What documents do I need?', 'What are the fees?', 'Talk to a counsellor'];
      } else if (/curricul|subject|syllabus|course/i.test(text)) {
        suggestions = ['Tell me about placements', 'What are the fees?', 'How do I register?'];
      } else if (prog) {
        suggestions = [`${prog} fees`, `${prog} placements`, 'How do I register?'];
      } else {
        suggestions = ['Tell me about placements', 'What are the fees?', 'How do I register?'];
      }
    }

    // Strip all tags from visible response
    const cleanResponse = fullResponse
      .replace(/<transition>.*?<\/transition>/g, '')
      .replace(/<suggestions>.*?<\/suggestions>/gis, '')
      .replace(/<fields>.*?<\/fields>/gis, '')
      .trim();

    return {
      response: cleanResponse,
      updates: {},
      transition: transition,
      suggestions,
    };
  } catch (error) {
    console.error('Counselling skill error:', error.message);
    return {
      response: `I apologize for the technical difficulty (${error.message || 'unknown error'}). Please try again in a moment.`,
      updates: {},
      transition: null,
    };
  }
}

export default handleMessage;
