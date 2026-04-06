import { getDb, persistDb } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

import programmes from '@/data/programmes.json';
import knowledgeBaseData from '@/data/knowledge-base.json';

const SKILL_LABELS = {
  admissions_assistant: 'Admissions Assistant',
  counselling: 'Counselling',
  human_handoff: 'Human Handoff',
  deferred: 'Deferred',
  payment_initiated: 'Payment Initiated',
};

function hasNonEmptyValue(value) {
  return value !== undefined && value !== null && value !== '';
}

function hasCriticalLeadDetails(lead) {
  return (
    hasNonEmptyValue(lead?.name) &&
    hasNonEmptyValue(lead?.email) &&
    hasNonEmptyValue(lead?.phone)
  );
}

function shouldPersistField(existingValue, nextValue) {
  return hasNonEmptyValue(nextValue) && String(existingValue || '').trim() !== String(nextValue || '').trim();
}

function findProgrammeByInterest(programmeInterest, programmeData = []) {
  const normalized = String(programmeInterest || '').toLowerCase();
  if (!normalized) {
    return null;
  }

  return (
    programmeData.find((programme) => {
      return (
        programme.name.toLowerCase().includes(normalized) ||
        normalized.includes(programme.slug.toLowerCase())
      );
    }) || null
  );
}

function buildPaymentLink(name, programme) {
  if (!programme) {
    return null;
  }

  const student = encodeURIComponent(
    String(name || 'student')
      .toLowerCase()
      .replace(/\s+/g, '-')
  );
  const programmeCode = encodeURIComponent(programme.slug || 'programme');
  return `https://pay.university.edu/register?student=${student}&programme=${programmeCode}&amount=${programme.registration_fee}`;
}

function formatJourneySummary(events = []) {
  const seen = new Set();
  const journeyItems = [];

  for (const event of events) {
    if (event.event_type === 'page_view' && event.page) {
      const label = event.page === 'home' ? 'the home page' : `the ${event.page} page`;
      if (!seen.has(label)) {
        seen.add(label);
        journeyItems.push(label);
      }
    }

    if (event.event_type === 'programme_detail_view' && event.section) {
      const label = `${String(event.section).toUpperCase()} programme details`;
      if (!seen.has(label)) {
        seen.add(label);
        journeyItems.push(label);
      }
    }
  }

  if (journeyItems.length === 0) {
    return '';
  }

  if (journeyItems.length === 1) {
    return journeyItems[0];
  }

  if (journeyItems.length === 2) {
    return `${journeyItems[0]} and ${journeyItems[1]}`;
  }

  return `${journeyItems.slice(0, -1).join(', ')}, and ${journeyItems.at(-1)}`;
}

// Map skill names to module imports
async function loadSkill(skillName) {
  try {
    let module;
    if (skillName === 'counselling') {
      module = await import('@/lib/skills/counselling');
    } else {
      module = await import('@/lib/skills/admissionsAssistant');
    }
    return module.default || module.handleMessage;
  } catch (error) {
    console.error(`Failed to load skill ${skillName}:`, error);
    return null;
  }
}

export async function POST(request) {
  try {
    const { message, session_id: providedSessionId, device_id } = await request.json();

    const db = await getDb();
    const session_id = providedSessionId || uuidv4();

    // Get or create lead record
    let lead = null;
    const leadCheckSql = 'SELECT * FROM leads WHERE session_id = ?';
    const leadCheckStmt = db.prepare(leadCheckSql);
    leadCheckStmt.bind([session_id]);

    if (leadCheckStmt.step()) {
      lead = leadCheckStmt.getAsObject();
    }
    leadCheckStmt.free();

    if (!lead) {
      // Create new lead
      const createLeadSql = `
        INSERT INTO leads (session_id, source_channel, conversation_stage, conversation_status)
        VALUES (?, 'web_chat', 'new', 'active')
      `;
      db.run(createLeadSql, [session_id]);

      lead = {
        session_id,
        phone: null,
        name: null,
        email: null,
        city: null,
        state: null,
        dob: null,
        qualification: null,
        qualification_details: null,
        academic_stream: null,
        programme_interest: null,
        specialisation: null,
        work_experience: null,
        current_role: null,
        journey_summary: null,
        intent_score: 0,
        source_channel: 'web_chat',
        conversation_stage: 'new',
        conversation_status: 'active'
      };
    }

    // Get journey summary from events
    let journeySummary = '';
    if (device_id) {
      const eventsSql = 'SELECT * FROM events WHERE device_id = ? ORDER BY timestamp ASC LIMIT 20';
      const eventsStmt = db.prepare(eventsSql);
      eventsStmt.bind([device_id]);

      const events = [];
      while (eventsStmt.step()) {
        events.push(eventsStmt.getAsObject());
      }
      eventsStmt.free();

      journeySummary = formatJourneySummary(events);
    }

    // Get conversation history
    const convSql = 'SELECT * FROM conversations WHERE session_id = ? ORDER BY timestamp ASC';
    const convStmt = db.prepare(convSql);
    convStmt.bind([session_id]);

    const conversationHistory = [];
    while (convStmt.step()) {
      conversationHistory.push(convStmt.getAsObject());
    }
    convStmt.free();

    const skillName =
      lead.conversation_stage === 'counselling' || hasCriticalLeadDetails(lead)
        ? 'counselling'
        : 'admissions_assistant';

    // Load and call the appropriate skill
    const skillFunction = await loadSkill(skillName);
    if (!skillFunction) {
      return Response.json(
        { error: `Skill ${skillName} not found` },
        { status: 500 }
      );
    }

    // Load programme data and knowledge base
    const programmeData = programmes;
    const knowledgeBase = knowledgeBaseData;

    // Call skill function
    const skillResult = await skillFunction(
      message,
      conversationHistory,
      lead,
      journeySummary,
      programmeData,
      knowledgeBase
    );

    const {
      response,
      updates = {},
      transition = null,
      payment_link = null,
      suggestions = [],
    } = skillResult;

    // Save user message (skip if initial empty message)
    if (message && message.trim()) {
      const userMsgSql = `
        INSERT INTO conversations (session_id, role, content, skill)
        VALUES (?, 'user', ?, ?)
      `;
      db.run(userMsgSql, [session_id, message, skillName]);
    }

    // Save assistant response
    const assistantMsgSql = `
      INSERT INTO conversations (session_id, role, content, skill)
      VALUES (?, 'assistant', ?, ?)
    `;
    db.run(assistantMsgSql, [session_id, response, skillName]);

    // Normalize field names (LLM may use camelCase)
    if (hasNonEmptyValue(updates.programmeInterest)) { updates.programme_interest = updates.programmeInterest; delete updates.programmeInterest; }
    if (hasNonEmptyValue(updates.qualificationDetails)) { updates.qualification_details = updates.qualificationDetails; delete updates.qualificationDetails; }
    if (hasNonEmptyValue(updates.academicStream)) { updates.academic_stream = updates.academicStream; delete updates.academicStream; }
    if (hasNonEmptyValue(updates.workExperience)) { updates.work_experience = updates.workExperience; delete updates.workExperience; }
    if (hasNonEmptyValue(updates.currentRole)) { updates.current_role = updates.currentRole; delete updates.currentRole; }
    if (updates.intentScore !== undefined && updates.intentScore !== null) { updates.intent_score = updates.intentScore; delete updates.intentScore; }
    if (updates.registrationStatus) { delete updates.registrationStatus; }

    const mergedLead = { ...lead, ...updates };
    const paymentLink =
      typeof payment_link === 'string'
        ? payment_link
        : payment_link
          ? buildPaymentLink(
              mergedLead.name,
              findProgrammeByInterest(mergedLead.programme_interest, programmeData)
            )
          : null;

    // Update lead with any new fields
    const updateFields = [];
    const updateValues = [];

    if (shouldPersistField(lead.phone, updates.phone)) {
      updateFields.push('phone = ?');
      updateValues.push(updates.phone);
    }
    if (shouldPersistField(lead.name, updates.name)) {
      updateFields.push('name = ?');
      updateValues.push(updates.name);
    }
    if (shouldPersistField(lead.email, updates.email)) {
      updateFields.push('email = ?');
      updateValues.push(updates.email);
    }
    if (shouldPersistField(lead.city, updates.city)) {
      updateFields.push('city = ?');
      updateValues.push(updates.city);
    }
    if (shouldPersistField(lead.state, updates.state)) {
      updateFields.push('state = ?');
      updateValues.push(updates.state);
    }
    if (shouldPersistField(lead.dob, updates.dob)) {
      updateFields.push('dob = ?');
      updateValues.push(updates.dob);
    }
    if (shouldPersistField(lead.qualification, updates.qualification)) {
      updateFields.push('qualification = ?');
      updateValues.push(updates.qualification);
    }
    if (shouldPersistField(lead.qualification_details, updates.qualification_details)) {
      updateFields.push('qualification_details = ?');
      updateValues.push(updates.qualification_details);
    }
    if (shouldPersistField(lead.academic_stream, updates.academic_stream)) {
      updateFields.push('academic_stream = ?');
      updateValues.push(updates.academic_stream);
    }
    if (shouldPersistField(lead.programme_interest, updates.programme_interest)) {
      updateFields.push('programme_interest = ?');
      updateValues.push(updates.programme_interest);
    }
    if (shouldPersistField(lead.specialisation, updates.specialisation)) {
      updateFields.push('specialisation = ?');
      updateValues.push(updates.specialisation);
    }
    if (shouldPersistField(lead.work_experience, updates.work_experience)) {
      updateFields.push('work_experience = ?');
      updateValues.push(updates.work_experience);
    }
    if (shouldPersistField(lead.current_role, updates.current_role)) {
      updateFields.push('current_role = ?');
      updateValues.push(updates.current_role);
    }
    if (updates.intent_score) {
      updateFields.push('intent_score = ?');
      updateValues.push(updates.intent_score);
    }
    if (transition) {
      updateFields.push('conversation_stage = ?');
      updateValues.push(transition);
    }

    // Always update last_interaction and journey_summary
    updateFields.push('last_interaction = CURRENT_TIMESTAMP');
    if (journeySummary) {
      updateFields.push('journey_summary = ?');
      updateValues.push(journeySummary);
    }

    if (updateFields.length > 0) {
      updateValues.push(session_id);
      const updateSql = `UPDATE leads SET ${updateFields.join(', ')} WHERE session_id = ?`;
      db.run(updateSql, updateValues);
    }

    await persistDb();

    return Response.json({
      response,
      session_id,
      skill: SKILL_LABELS[skillName] || skillName,
      collected_fields: updates,
      payment_link: paymentLink,
      suggestions: Array.isArray(suggestions) ? suggestions : [],
    });
  } catch (error) {
    console.error('Error in chat route:', error);
    return Response.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
