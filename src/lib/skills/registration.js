import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

/**
 * Registration Skill - Guides students through the registration and payment process
 * Confirms programme choice, checks eligibility, and handles payment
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

  // Build student profile context (DB uses snake_case)
  const studentProfile = leadData ? `
Student Profile:
- Name: ${leadData.name || 'Student'}
- Email: ${leadData.email || 'Not provided'}
- Qualification: ${leadData.qualification || 'Not provided'}
- Qualification Details: ${leadData.qualification_details || 'Not provided'}
- Programme Interest: ${leadData.programme_interest || 'Not provided'}
- Specialisation: ${leadData.specialisation || 'Not specified'}
- Work Experience: ${leadData.work_experience || 'None'}
` : 'No student profile available.';

  // Find the selected programme details
  let selectedProgramme = null;
  const progInterest = leadData?.programme_interest || '';
  if (progInterest && programmeData && Array.isArray(programmeData)) {
    selectedProgramme = programmeData.find(p => p.name.toLowerCase().includes(progInterest.toLowerCase()) || progInterest.toLowerCase().includes(p.slug));
  }

  const programmeDetails = selectedProgramme ? `
Selected Programme Details:
- Name: ${selectedProgramme.name}
- Duration: ${selectedProgramme.duration}
- Total Fees: ₹${selectedProgramme.total_fees?.toLocaleString('en-IN')}
- Semester Fee: ₹${selectedProgramme.semester_fee?.toLocaleString('en-IN')}
- Registration Fee: ₹${selectedProgramme.registration_fee?.toLocaleString('en-IN')}
- Eligibility: ${selectedProgramme.eligibility?.min_qualification}, Min ${selectedProgramme.eligibility?.min_percentage}%
- Specialisations: ${selectedProgramme.specialisations?.map(s => s.name).join(', ')}
` : 'No programme selected yet.';

  const systemPrompt = `You are a professional registration coordinator guiding students through the final admission steps. Your role is to:

${studentProfile}

${programmeDetails}

Your responsibilities:
1. Confirm the programme and specialisation choice with the student
2. Run eligibility verification (compare student's qualification with programme requirements)
3. Present the fee structure clearly:
   - Registration fee
   - Total programme fees
   - EMI options (if available)
4. Generate and present a mock payment link
5. Handle deferrals gracefully when students want to pay later or consult family
6. Ensure all required documentation is noted

Conversation flow:
1. Confirm programme and specialisation choice
2. Run eligibility check based on the student's qualifications
3. If not eligible, explain gracefully and suggest alternatives
4. If eligible, present fee summary with EMI options
5. Offer payment link or deferral option
6. If paying now, include payment link confirmation
7. If deferring, confirm next steps and timeline

Response guidelines:
- Be professional, warm, and reassuring
- Use clear numerical formatting for fees (₹ with proper formatting)
- Be transparent about all costs
- Offer flexibility without pressure
- Address concerns about deferrals positively: "We understand family decisions are important. We'll keep your registration active."

Transition indicators:
- If the student is ready to proceed with payment, include: <payment_link>true</payment_link>
- If the student wants to defer/pay later, include: <transition>deferred</transition>
- Otherwise, continue the conversation

Payment link format (mock):
Generate a payment link in this format: https://pay.university.edu/register?student=[name]&programme=[programme]&amount=[amount]

IMPORTANT: Always verify eligibility based on these criteria:
- Minimum qualification level must match programme requirements
- Percentage/GPA should meet minimum threshold (if specified)
- Stream compatibility (if applicable)
Be fair but strict in eligibility checks.`;

  // Build message array - clean history to only include role & content
  const cleanHistory = conversationHistory
    .filter(m => m.role && m.content)
    .map(m => ({ role: m.role, content: m.content }));

  const messages = message && message.trim()
    ? [...cleanHistory, { role: 'user', content: message }]
    : cleanHistory.length > 0
      ? cleanHistory
      : [{ role: 'user', content: 'I would like to proceed with registration.' }];

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      system: systemPrompt,
      messages: messages,
    });

    const fullResponse = response.content[0].type === 'text' ? response.content[0].text : '';

    // Extract transition indicators
    let transition = null;
    const paymentMatch = fullResponse.match(/<payment_link>true<\/payment_link>/);
    const deferredMatch = fullResponse.match(/<transition>deferred<\/transition>/);

    if (paymentMatch) {
      transition = 'payment_initiated';
    } else if (deferredMatch) {
      transition = 'deferred';
    }

    // Strip special tags from visible response
    const cleanResponse = fullResponse
      .replace(/<payment_link>.*?<\/payment_link>/g, '')
      .replace(/<transition>.*?<\/transition>/g, '')
      .trim();

    return {
      response: cleanResponse,
      updates: {
        // Update registration status based on transitions
        ...(transition === 'payment_initiated' && { registrationStatus: 'payment_initiated' }),
        ...(transition === 'deferred' && { registrationStatus: 'deferred' }),
      },
      transition: transition,
    };
  } catch (error) {
    console.error('Registration API Error:', error.message);

    if (error.message.includes('API key')) {
      return {
        response: 'I apologize, but there\'s an authentication issue. Please ensure the ANTHROPIC_API_KEY is properly configured.',
        updates: {},
        transition: null,
      };
    }

    return {
      response: 'I apologize for the technical difficulty with the registration system. Please try again in a moment, or contact our support team for assistance.',
      updates: {},
      transition: null,
    };
  }
}

export default handleMessage;
