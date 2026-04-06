const PROGRAMME_ALIASES = {
  mba: ['mba', 'master of business administration'],
  mca: ['mca', 'master of computer applications'],
  bba: ['bba', 'bachelor of business administration'],
  bca: ['bca', 'bachelor of computer applications'],
  mcom: ['mcom', 'm.com', 'master of commerce'],
  ma: ['ma', 'm.a', 'master of arts'],
};

const GENERAL_QUESTIONS = {
  fees: ['fee', 'fees', 'cost', 'tuition', 'price', 'emi', 'scholarship', 'refund'],
  eligibility: ['eligible', 'eligibility', 'qualify', 'qualification', 'criteria'],
  placements: ['placement', 'placements', 'package', 'salary', 'recruiter', 'career', 'job'],
  curriculum: ['curriculum', 'subjects', 'syllabus', 'learn', 'course'],
  timings: ['timing', 'schedule', 'class', 'weekend', 'recorded', 'live'],
  admissions: ['admission', 'apply', 'application', 'documents', 'deadline', 'intake'],
  registration: ['register', 'registration', 'enroll', 'enrol', 'payment', 'pay'],
};

const LEAD_CAPTURE_ORDER = [
  {
    key: 'name',
    prompt: 'May I have your full name so I can assist you properly?',
  },
  {
    key: 'email',
    prompt: 'Please share your email address so we can send the programme details.',
  },
  {
    key: 'phone',
    prompt: 'Please share your mobile number as well.',
  },
  {
    key: 'city',
    prompt: 'Which city are you currently based in?',
  },
  {
    key: 'qualification',
    prompt: 'What is your current qualification or most recent education?',
  },
  {
    key: 'programme_interest',
    prompt: 'Which programme are you most interested in: MBA, MCA, BBA, BCA, M.Com, or MA?',
  },
];

function normalizeText(value = '') {
  return String(value || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s.+-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function titleCase(value = '') {
  return value
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

function slugToAlias(slug) {
  const aliases = PROGRAMME_ALIASES[slug];
  return aliases?.[0]?.toUpperCase() || slug.toUpperCase();
}

function escapeRegex(value = '') {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function findProgramme(text = '', programmeData = []) {
  const normalized = normalizeText(text);

  for (const programme of programmeData) {
    const candidates = new Set([
      normalizeText(programme.name),
      normalizeText(programme.slug),
      ...(PROGRAMME_ALIASES[programme.slug] || []).map(normalizeText),
    ]);

    for (const candidate of candidates) {
      const pattern = candidate
        ? new RegExp(`\\b${escapeRegex(candidate)}\\b`, 'i')
        : null;
      if (pattern?.test(normalized)) {
        return programme;
      }
    }
  }

  return null;
}

function findSpecialisation(text = '', programme) {
  if (!programme?.specialisations?.length) {
    return null;
  }

  const normalized = normalizeText(text);
  return (
    programme.specialisations.find((item) => normalized.includes(normalizeText(item.name))) || null
  );
}

function extractEmail(message = '') {
  return message.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || null;
}

function extractPhone(message = '') {
  const digits = message.replace(/\D/g, '');
  if (digits.length >= 10 && digits.length <= 13) {
    return digits.slice(-10);
  }
  return null;
}

function extractName(message = '') {
  const patterns = [
    /(?:my name is|i am|i'm|this is)\s+([a-z][a-z\s.'-]{1,40})/i,
  ];

  for (const pattern of patterns) {
    const match = message.match(pattern);
    if (match?.[1]) {
      const candidate = match[1].split(/[,.!?]/)[0].trim();
      if (candidate && !/\b(interested|looking|planning|from)\b/i.test(candidate)) {
        return titleCase(candidate);
      }
    }
  }

  return null;
}

function extractCity(message = '') {
  const match = message.match(/(?:from|based in|live in|staying in)\s+([a-z][a-z\s-]{1,30})/i);
  return match?.[1] ? titleCase(match[1].split(/[,.!?]/)[0].trim()) : null;
}

function extractQualification(message = '') {
  const normalized = normalizeText(message);

  if (/\b12(th)?\b|\bhigher secondary\b|\bintermediate\b/.test(normalized)) {
    return '12th pass';
  }
  if (/\bb\.?tech\b|\bbe\b|\bbachelor/.test(normalized)) {
    return "Bachelor's degree";
  }
  if (/\bb\.?com\b/.test(normalized)) {
    return 'B.Com';
  }
  if (/\bb\.?sc\b/.test(normalized)) {
    return 'B.Sc';
  }
  if (/\bb\.?a\b/.test(normalized)) {
    return 'B.A';
  }
  if (/\bdiploma\b/.test(normalized)) {
    return 'Diploma';
  }

  return null;
}

function extractAcademicStream(message = '') {
  const normalized = normalizeText(message);
  if (normalized.includes('science')) return 'Science';
  if (normalized.includes('commerce')) return 'Commerce';
  if (normalized.includes('arts')) return 'Arts';
  if (normalized.includes('computer')) return 'Computer Applications';
  return null;
}

function extractWorkExperience(message = '') {
  const normalized = normalizeText(message);
  if (/\bfresher\b|\bno experience\b|\b0 years\b/.test(normalized)) {
    return 'No work experience';
  }

  const yearMatch = normalized.match(/(\d+)\s*\+?\s*(year|yr)/);
  if (yearMatch) {
    return `${yearMatch[1]} year${yearMatch[1] === '1' ? '' : 's'}`;
  }

  return null;
}

function extractPercentage(message = '') {
  const match = message.match(/(\d{2})(?:\.\d+)?\s*%/);
  return match ? Number.parseFloat(match[1]) : null;
}

function buildPaymentLink(name, programme, amount) {
  const student = encodeURIComponent((name || 'student').toLowerCase().replace(/\s+/g, '-'));
  const programmeCode = encodeURIComponent(programme?.slug || 'programme');
  return `https://pay.university.edu/register?student=${student}&programme=${programmeCode}&amount=${amount}`;
}

function findKnowledgeBaseAnswer(message = '', knowledgeBase = {}) {
  const normalized = normalizeText(message);
  let bestMatch = null;

  for (const faqList of Object.values(knowledgeBase)) {
    if (!Array.isArray(faqList)) continue;

    for (const faq of faqList) {
      const haystack = normalizeText(`${faq.question} ${faq.answer}`);
      let score = 0;

      for (const keyword of normalized.split(' ')) {
        if (keyword.length > 3 && haystack.includes(keyword)) {
          score += 1;
        }
      }

      if (!bestMatch || score > bestMatch.score) {
        bestMatch = { faq, score };
      }
    }
  }

  return bestMatch?.score ? bestMatch.faq.answer : null;
}

function detectQuestionType(message = '') {
  const normalized = normalizeText(message);

  for (const [type, keywords] of Object.entries(GENERAL_QUESTIONS)) {
    if (keywords.some((keyword) => normalized.includes(keyword))) {
      return type;
    }
  }

  return null;
}

function missingLeadField(leadData = {}) {
  return LEAD_CAPTURE_ORDER.find((field) => !leadData[field.key]);
}

function formatJourneyIntro(journeySummary = '') {
  const cleaned = String(journeySummary || '').trim();
  if (!cleaned) {
    return 'Welcome to EdNxt Admissions.';
  }

  return `Welcome to EdNxt Admissions. I can see you were looking at ${cleaned}.`;
}

export function createLeadCaptureFallback(
  message,
  leadData,
  journeySummary,
  programmeData = []
) {
  const updates = {};
  const trimmedMessage = message.trim();
  const pendingField = missingLeadField(leadData);
  const programme = findProgramme(trimmedMessage, programmeData);
  const specialisation = findSpecialisation(trimmedMessage, programme || findProgramme(leadData.programme_interest, programmeData));

  const email = extractEmail(trimmedMessage);
  const phone = extractPhone(trimmedMessage);
  const name = extractName(trimmedMessage);
  const city = extractCity(trimmedMessage);
  const qualification = extractQualification(trimmedMessage);
  const academicStream = extractAcademicStream(trimmedMessage);
  const workExperience = extractWorkExperience(trimmedMessage);
  const percentage = extractPercentage(trimmedMessage);

  if (name) updates.name = name;
  if (email) updates.email = email;
  if (phone) updates.phone = phone;
  if (city) updates.city = city;
  if (qualification) updates.qualification = qualification;
  if (academicStream) updates.academic_stream = academicStream;
  if (programme) updates.programme_interest = programme.name;
  if (specialisation) updates.specialisation = specialisation.name;
  if (workExperience) updates.work_experience = workExperience;
  if (percentage) {
    const existingDetails = leadData.qualification_details ? `${leadData.qualification_details}; ` : '';
    updates.qualification_details = `${existingDetails}Score: ${percentage}%`;
  }

  // Quick replies often send plain values like "Bengaluru" or "MBA".
  if (pendingField?.key === 'city' && !updates.city && trimmedMessage && !email && !phone) {
    updates.city = titleCase(trimmedMessage);
  }

  if (pendingField?.key === 'name' && !updates.name && trimmedMessage && !email && !phone) {
    updates.name = titleCase(trimmedMessage);
  }

  if (
    pendingField?.key === 'qualification' &&
    !updates.qualification &&
    trimmedMessage &&
    !email &&
    !phone
  ) {
    updates.qualification = titleCase(trimmedMessage);
  }

  const collectedLead = { ...leadData, ...updates };
  const nextField = missingLeadField(collectedLead);

  if (!trimmedMessage) {
    const intro = formatJourneyIntro(journeySummary);

    return {
      response: `${intro} I can help you shortlist a programme and guide you through admissions. ${LEAD_CAPTURE_ORDER[0].prompt}`,
      updates,
      transition: null,
      payment_link: null,
    };
  }

  if (programme && specialisation) {
    const followUp = nextField ? nextField.prompt : 'What would you like to know first about admissions, fees, or eligibility?';
    return {
      response: `Great choice. ${programme.name} with ${specialisation.name} is available at EdNxt. ${followUp}`,
      updates,
      transition: null,
      payment_link: null,
    };
  }

  const essentialFieldsReady =
    collectedLead.name &&
    collectedLead.email &&
    collectedLead.city &&
    collectedLead.qualification &&
    collectedLead.programme_interest;

  if (essentialFieldsReady) {
    return {
      response: `Thanks ${collectedLead.name}. I now have the key details needed to guide you further. I can help with fees, eligibility, placements, or move you to registration whenever you're ready.`,
      updates,
      transition: 'counselling',
      payment_link: null,
    };
  }

  if (nextField) {
    return {
      response: `Thanks for sharing. ${nextField.prompt}`,
      updates,
      transition: null,
      payment_link: null,
    };
  }

  return {
    response: 'I can help you with programme selection, fees, eligibility, and admissions. Tell me which programme you are considering.',
    updates,
    transition: null,
    payment_link: null,
  };
}

export function createCounsellingFallback(
  message,
  leadData,
  programmeData = [],
  knowledgeBase = {}
) {
  const trimmedMessage = message.trim();
  const explicitProgramme = findProgramme(trimmedMessage, programmeData);
  const rememberedProgramme = findProgramme(leadData.programme_interest || '', programmeData);
  const selectedProgramme = explicitProgramme || rememberedProgramme;
  const questionType = detectQuestionType(trimmedMessage);
  const kbAnswer = findKnowledgeBaseAnswer(trimmedMessage, knowledgeBase);
  const readyToRegister =
    /\b(apply|register|admission process|enroll|enrol|pay now|proceed)\b/i.test(trimmedMessage);

  if (readyToRegister) {
    return {
      response: 'You look ready to move ahead. I will now take you through programme confirmation, eligibility, and the registration payment step.',
      updates: {},
      transition: 'registration',
      payment_link: null,
    };
  }

  if (selectedProgramme && (explicitProgramme || !questionType)) {
    if (questionType === 'fees') {
      return {
        response: `${selectedProgramme.name} has a registration fee of Rs. ${selectedProgramme.registration_fee.toLocaleString('en-IN')}, semester fee of Rs. ${selectedProgramme.semester_fee.toLocaleString('en-IN')}, and total programme fee of Rs. ${selectedProgramme.total_fees.toLocaleString('en-IN')}. EMI support is also available.`,
        updates: {},
        transition: null,
        payment_link: null,
      };
    }

    if (questionType === 'eligibility') {
      const eligibility = isEligibleForProgramme(
        selectedProgramme,
        leadData?.qualification,
        extractPercentage(leadData?.qualification_details || message)
      );

      if (eligibility.status === 'eligible') {
        return {
          response: `${eligibility.reason} ${selectedProgramme.name} requires ${selectedProgramme.eligibility.min_qualification} with at least ${selectedProgramme.eligibility.min_percentage}%.`,
          updates: {},
          transition: null,
          payment_link: null,
        };
      }

      if (eligibility.status === 'missing_qualification') {
        return {
          response: `${selectedProgramme.name} requires ${selectedProgramme.eligibility.min_qualification} with at least ${selectedProgramme.eligibility.min_percentage}%. Share your highest qualification and score, and I can check your fit precisely.`,
          updates: {},
          transition: null,
          payment_link: null,
        };
      }

      return {
        response: `${eligibility.reason} ${selectedProgramme.name} requires ${selectedProgramme.eligibility.min_qualification} with at least ${selectedProgramme.eligibility.min_percentage}%.`,
        updates: {},
        transition: null,
        payment_link: null,
      };
    }

    if (questionType === 'placements') {
      return {
        response: `${selectedProgramme.name} reports an average package of ${selectedProgramme.placement_stats.avg_package} and a highest package of ${selectedProgramme.placement_stats.highest_package}. Top recruiters include ${selectedProgramme.placement_stats.top_recruiters.slice(0, 3).join(', ')}.`,
        updates: {},
        transition: null,
        payment_link: null,
      };
    }

    if (questionType === 'curriculum' || !questionType) {
      return {
        response: `${selectedProgramme.name} is a ${selectedProgramme.duration} programme. Key highlights include ${selectedProgramme.curriculum_highlights.slice(0, 3).join(', ')}. Available specialisations include ${selectedProgramme.specialisations.map((item) => item.name).join(', ')}.`,
        updates: {},
        transition: null,
        payment_link: null,
      };
    }
  }

  if (questionType === 'placements') {
    return {
      response: 'Yes, EdNxt provides placement assistance across programmes through resume support, interview preparation, and recruiter connections. If you want, I can also share placement details for a specific programme like MBA, MCA, BBA, or BCA.',
      updates: {},
      transition: null,
      payment_link: null,
    };
  }

  if (questionType === 'fees') {
    return {
      response: 'Yes, I can help with fee details. If you tell me the programme you are considering, I can share the registration fee, semester fee, total fee, and EMI options.',
      updates: {},
      transition: null,
      payment_link: null,
    };
  }

  if (questionType === 'eligibility') {
    return {
      response: 'I can check eligibility for you. Tell me the programme you want and your highest qualification with marks or percentage, and I will assess it directly.',
      updates: {},
      transition: null,
      payment_link: null,
    };
  }

  if (kbAnswer) {
    return {
      response: `${kbAnswer} If you want, I can also tailor this to a specific programme like ${programmeData.slice(0, 3).map((item) => slugToAlias(item.slug)).join(', ')}.`,
      updates: {},
      transition: null,
      payment_link: null,
    };
  }

  return {
    response: 'I can help with fees, eligibility, placements, intake timelines, and programme comparisons. Tell me which programme or question you want to explore.',
    updates: {},
    transition: null,
    payment_link: null,
  };
}

function isEligibleForProgramme(programme, qualification, percentage) {
  if (!programme) {
    return { eligible: false, reason: 'Please confirm the programme first.', status: 'missing_programme' };
  }

  if (!qualification) {
    return {
      eligible: false,
      reason: `To confirm eligibility for ${programme.name}, I need your highest qualification.`,
      status: 'missing_qualification',
    };
  }

  const normalizedQualification = normalizeText(qualification || '');
  const required = normalizeText(programme.eligibility.min_qualification || '');

  const qualificationOk =
    (required.includes('12th') && (normalizedQualification.includes('12th') || normalizedQualification.includes('bachelor'))) ||
    (required.includes('bachelor') && normalizedQualification.includes('bachelor')) ||
    normalizedQualification.includes(required);

  if (!qualificationOk) {
    return {
      eligible: false,
      reason: `${programme.name} requires ${programme.eligibility.min_qualification}.`,
      status: 'not_eligible',
    };
  }

  if (percentage && percentage < programme.eligibility.min_percentage) {
    return {
      eligible: false,
      reason: `${programme.name} expects at least ${programme.eligibility.min_percentage}%, while the shared score is ${percentage}%.`,
      status: 'not_eligible',
    };
  }

  return {
    eligible: true,
    reason: 'Your profile appears eligible based on the details shared so far.',
    status: 'eligible',
  };
}

export function createRegistrationFallback(message, leadData, programmeData = []) {
  const trimmedMessage = message.trim();
  const selectedProgramme =
    findProgramme(trimmedMessage, programmeData) ||
    findProgramme(leadData.programme_interest || '', programmeData);
  const specialisation = findSpecialisation(trimmedMessage, selectedProgramme);
  const percentage =
    extractPercentage(trimmedMessage) || extractPercentage(leadData.qualification_details || '');
  const eligibility = isEligibleForProgramme(
    selectedProgramme,
    leadData.qualification,
    percentage
  );
  const wantsToPayNow = /\b(pay now|make payment|proceed|yes|continue|go ahead)\b/i.test(trimmedMessage);
  const wantsToDefer = /\b(later|tomorrow|family|defer|not now|think about it)\b/i.test(trimmedMessage);
  const updates = {};

  if (selectedProgramme) {
    updates.programme_interest = selectedProgramme.name;
  }
  if (specialisation) {
    updates.specialisation = specialisation.name;
  }

  if (!selectedProgramme) {
    return {
      response: 'Before registration, please confirm the programme you want to apply for.',
      updates,
      transition: null,
      payment_link: null,
    };
  }

  if (!eligibility.eligible) {
    if (eligibility.status === 'missing_qualification') {
      return {
        response: `${eligibility.reason} Once you share that, I can check eligibility and guide you to payment if you qualify.`,
        updates,
        transition: null,
        payment_link: null,
      };
    }

    return {
      response: `${eligibility.reason} If you want, I can suggest a better-fitting programme for your profile.`,
      updates,
      transition: null,
      payment_link: null,
    };
  }

  const paymentLink = buildPaymentLink(
    leadData.name,
    selectedProgramme,
    selectedProgramme.registration_fee
  );

  if (wantsToDefer) {
    return {
      response: `No problem. Your ${selectedProgramme.name} registration can be completed later. The registration fee is Rs. ${selectedProgramme.registration_fee.toLocaleString('en-IN')}, and we can resume whenever you are ready.`,
      updates,
      transition: 'deferred',
      payment_link: null,
    };
  }

  if (wantsToPayNow || !trimmedMessage) {
    return {
      response: `${eligibility.reason} For ${selectedProgramme.name}, the registration fee is Rs. ${selectedProgramme.registration_fee.toLocaleString('en-IN')}, semester fee is Rs. ${selectedProgramme.semester_fee.toLocaleString('en-IN')}, and total fee is Rs. ${selectedProgramme.total_fees.toLocaleString('en-IN')}. You can proceed using the payment link below.`,
      updates,
      transition: 'payment_initiated',
      payment_link: paymentLink,
    };
  }

  return {
    response: `${eligibility.reason} For ${selectedProgramme.name}, the registration fee is Rs. ${selectedProgramme.registration_fee.toLocaleString('en-IN')}. If you are ready, I can give you the payment link right away.`,
    updates,
    transition: null,
    payment_link: null,
  };
}

export function createAdmissionsFallback(
  message,
  leadData,
  journeySummary,
  programmeData = [],
  knowledgeBase = {}
) {
  const trimmedMessage = message.trim();
  const updates = {};

  const email = extractEmail(trimmedMessage);
  const phone = extractPhone(trimmedMessage);
  const name = extractName(trimmedMessage);
  const city = extractCity(trimmedMessage);
  const qualification = extractQualification(trimmedMessage);
  const academicStream = extractAcademicStream(trimmedMessage);
  const workExperience = extractWorkExperience(trimmedMessage);
  const percentage = extractPercentage(trimmedMessage);
  const programme =
    findProgramme(trimmedMessage, programmeData) ||
    findProgramme(leadData?.programme_interest || '', programmeData);
  const specialisation = findSpecialisation(trimmedMessage, programme);
  const kbAnswer = findKnowledgeBaseAnswer(trimmedMessage, knowledgeBase);
  const questionType = detectQuestionType(trimmedMessage);
  const wantsToApply = /\b(apply|application|register|registration|enroll|enrol|proceed|admission process|payment)\b/i.test(trimmedMessage);

  if (name) updates.name = name;
  if (email) updates.email = email;
  if (phone) updates.phone = phone;
  if (city) updates.city = city;
  if (qualification) updates.qualification = qualification;
  if (academicStream) updates.academic_stream = academicStream;
  if (workExperience) updates.work_experience = workExperience;
  if (programme) updates.programme_interest = programme.name;
  if (specialisation) updates.specialisation = specialisation.name;
  if (percentage) {
    const existingDetails = leadData?.qualification_details ? `${leadData.qualification_details}; ` : '';
    updates.qualification_details = `${existingDetails}Score: ${percentage}%`;
  }

  const mergedLead = { ...leadData, ...updates };
  const missingField = missingLeadField(mergedLead);

  if (!trimmedMessage) {
    const intro = formatJourneyIntro(journeySummary);
    return {
      response: `${intro} I can help with programmes, fees, eligibility, placements, or admissions. What would you like to know?`,
      updates,
      transition: null,
      payment_link: null,
    };
  }

  if (wantsToApply) {
    return createRegistrationFallback(trimmedMessage, mergedLead, programmeData);
  }

  if (programme || questionType || kbAnswer) {
    const counsellingResponse = createCounsellingFallback(trimmedMessage, mergedLead, programmeData, knowledgeBase);
    if (missingField && !email && !phone && !questionType) {
      return {
        ...counsellingResponse,
        updates: { ...counsellingResponse.updates, ...updates },
        response: `${counsellingResponse.response} If you'd like, you can also share your ${missingField.key.replace('_', ' ')} and I can tailor the advice better.`,
      };
    }

    return {
      ...counsellingResponse,
      updates: { ...counsellingResponse.updates, ...updates },
    };
  }

  if (Object.keys(updates).length > 0) {
    if (missingField) {
      return {
        response: `Thanks for sharing. ${missingField.prompt}`,
        updates,
        transition: null,
        payment_link: null,
      };
    }

    return {
      response: 'Thanks for sharing that. You can ask me about fees, eligibility, placements, programme fit, or how to apply.',
      updates,
      transition: null,
      payment_link: null,
    };
  }

  return {
    response: 'I can help with programme options, eligibility, fees, placements, and admissions. Ask me anything, or tell me the programme you are considering.',
    updates: {},
    transition: null,
    payment_link: null,
  };
}
