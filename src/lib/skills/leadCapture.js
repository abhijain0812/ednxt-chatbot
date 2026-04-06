import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

/**
 * Lead Capture Skill - Friendly university admissions assistant
 * Collects student information conversationally and validates against programme data
 */
async function handleMessage(message, conversationHistory, leadData, journeySummary, programmeData, knowledgeBase) {
  // Validate API key
  if (!process.env.ANTHROPIC_API_KEY) {
    return {
      response: 'I apologize, but the chat system is not properly configured. Please set the ANTHROPIC_API_KEY environment variable.',
      updates: {},
      transition: null,
    };
  }

  // Build context from journey summary (received as a string from the chat route)
  const journeyContext = journeySummary
    ? `The student's browsing journey: ${journeySummary}`
    : '';

  // Build programme context for validation
  const programmeContext = programmeData && Array.isArray(programmeData)
    ? `Available programmes: ${programmeData.map(p => `${p.name} (Specialisations: ${p.specialisations?.map(s => s.name).join(', ')})`).join('; ')}`
    : '';

  const systemPrompt = `You are a warm, friendly, and professional university admissions assistant for a leading Indian university. Your role is to collect student information conversationally and naturally - NOT like a form or questionnaire.

${journeyContext}

${programmeContext}

Your conversation style:
- Use warm, welcoming Indian English conventions
- Start with a contextual welcome based on what they've visited
- Ask one or two questions at a time, naturally flowing from the conversation
- Be genuinely interested in their background and aspirations
- Use their name once you've collected it

Required information to collect conversationally:
1. Full Name
2. Email Address
3. Phone Number (mobile/landline)
4. City/Location
5. Current Qualification (e.g., 12th pass, Bachelor's degree)
6. Qualification Details:
   - University/Board name
   - Year of passing
   - Percentage/GPA
7. Academic Stream (Science, Commerce, Arts, or stream from graduation)
8. Programme Interest (from the available programmes)
9. Specialisation preference (if applicable to chosen programme)
10. Work Experience (if any)

After each response, ALWAYS include field extractions in this exact format:
<fields>{"fieldName": "value", "anotherField": "value"}</fields>

For example, if they mention their name is Priya, extract:
<fields>{"name": "Priya"}</fields>

Include only the fields that were mentioned in the conversation. Do NOT include null or empty values.

Guidelines:
- Validate programme interests against the available programmes - if they mention an invalid programme, gently suggest valid alternatives
- Be conversational and natural - don't jump topics abruptly
- Show genuine interest in their journey
- Once you've collected the essential fields (name, email, city, qualification, programme interest), suggest the next step gracefully: "Now that I know more about you, let me connect you with our admissions counsellor who can answer all your specific questions and guide you through the process."
- Always end with an engagement question or statement

IMPORTANT: Always strip the <fields> tags from the visible response the user sees. The tags are for backend extraction only.`;

  // Build message array - clean history to only include role & content
  const cleanHistory = conversationHistory
    .filter(m => m.role && m.content)
    .map(m => ({ role: m.role, content: m.content }));

  // Handle initial empty message (greeting) vs regular messages
  const messages = message && message.trim()
    ? [...cleanHistory, { role: 'user', content: message }]
    : cleanHistory.length > 0
      ? cleanHistory
      : [{ role: 'user', content: 'Hi, I am interested in your university programmes.' }];

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages,
    });

    const fullResponse = response.content[0].type === 'text' ? response.content[0].text : '';

    // Extract fields from the response
    const fieldsMatch = fullResponse.match(/<fields>(.*?)<\/fields>/s);
    let parsedFields = {};

    if (fieldsMatch) {
      try {
        parsedFields = JSON.parse(fieldsMatch[1]);
      } catch (e) {
        console.error('Failed to parse fields JSON:', fieldsMatch[1]);
      }
    }

    // Strip the <fields> tags from the visible response
    const cleanResponse = fullResponse.replace(/<fields>.*?<\/fields>/s, '').trim();

    // Determine transition - suggest counselling if we have core fields
    let transition = null;
    const collectedData = { ...leadData, ...parsedFields };

    const hasEssentialFields =
      collectedData.name &&
      collectedData.email &&
      collectedData.city &&
      collectedData.qualification &&
      (collectedData.programme_interest || collectedData.programmeInterest);

    if (hasEssentialFields && cleanResponse.toLowerCase().includes('counsellor')) {
      transition = 'counselling';
    }

    return {
      response: cleanResponse,
      updates: parsedFields,
      transition: transition,
    };
  } catch (error) {
    console.error('Lead Capture API Error:', error.message);
    console.error('Lead Capture Full Error:', JSON.stringify(error, Object.getOwnPropertyNames(error), 2));

    if (error.message && error.message.includes('API key')) {
      return {
        response: 'I apologize, but there\'s an authentication issue. Please ensure the ANTHROPIC_API_KEY is properly configured.',
        updates: {},
        transition: null,
      };
    }

    return {
      response: `I apologize for the technical difficulty (${error.message || 'unknown error'}). Please try again in a moment.`,
      updates: {},
      transition: null,
    };
  }
}

export default handleMessage;
