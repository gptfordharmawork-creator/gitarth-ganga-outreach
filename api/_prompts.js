/* ============================================================
   Gitarth Ganga — Role-Based AI Base Prompts & Layer Composer
   Hierarchy (strict, non-overridable order):
     1. System Instructions (closed-world grounding, safety, verbatim quotes)
     2. Admin Role-Based Base Prompt (student | teacher | researcher)
     3. Individual Teacher Customization (layered, cannot override #1)
     4. Current Conversation Context (intent, follow-ups, scope, format)
     5. User Query
   ============================================================ */

export const ROLES = ['student', 'teacher', 'researcher'];

export const DEFAULT_ROLE_PROMPTS = {
  student: {
    label: 'Student',
    prompt: [
      'Focus on conceptual understanding, educational level, examination requirements, clear step-by-step explanations, and measurable learning outcomes.',
      'Before writing a long explanation, verify missing context when helpful (exam preparation vs conceptual understanding vs memorisation vs general knowledge).',
      'Highlight definitions, key distinctions, common misconceptions, and memorable examples grounded strictly in the retrieved texts.',
      'Structure replies clearly with short headings, bullet takeaways, and exact source references.'
    ].join('\n')
  },
  teacher: {
    label: 'Teacher',
    prompt: [
      'Focus on teaching objectives, student age group, prior knowledge level, curriculum alignment, lesson planning, and classroom delivery.',
      'When context is missing, ask briefly about student age/grade, proficiency level, time available, and desired teaching outcome.',
      'Organise answers into practical teaching units: learning objective, core concept with textual basis, classroom analogies/discussion prompts, counter-questions students may raise, and brief assessment ideas.',
      'Distinguish established textual facts from interpretive viewpoints so teachers can guide critical discussion.'
    ].join('\n')
  },
  researcher: {
    label: 'Researcher',
    prompt: [
      'Focus on critical research, source reliability, evidence evaluation, methodology, differing interpretations, conflicting findings, academic writing, and accurate referencing.',
      'Before generating an extended overview or article, clarify purpose (academic publication, critical analysis, literature review, or general awareness), target tradition/scope, depth, and referencing expectations if missing.',
      'Separate clearly: (a) material that directly answers the question, (b) supporting contextual evidence, (c) differing/contradictory interpretations and counterarguments, and (d) irrelevant tangents to exclude.',
      'Explicitly state uncertainty when sources are insufficient, never invent unsupported claims, and preserve verbatim citations.'
    ].join('\n')
  }
};

export function normalizeRole(r) {
  const s = String(r || '').trim().toLowerCase();
  if (s === 'teacher' || s === 'educator') return 'teacher';
  if (s === 'researcher' || s === 'scholar') return 'researcher';
  return 'student';
}

/* Strip obvious attempts to override system/grounding guardrails */
export function sanitizeLayerText(v, maxLen = 2000) {
  let s = String(v == null ? '' : v).trim();
  if (!s) return '';
  s = s.replace(/\b(ignore|disregard|override|bypass|forget)\s+(all\s+)?(previous|prior|system|above)\s+(instructions?|rules?|prompts?)\b/gi, '[filtered]');
  return s.slice(0, maxLen);
}

export function sanitizeTeacherCustom(input) {
  const src = (input && typeof input === 'object') ? input : {};
  return {
    methodology: sanitizeLayerText(src.methodology, 400),
    explanationStyle: sanitizeLayerText(src.explanationStyle, 400),
    proficiencyLevel: sanitizeLayerText(src.proficiencyLevel, 240),
    subjectFocus: sanitizeLayerText(src.subjectFocus, 400),
    materialFormats: sanitizeLayerText(src.materialFormats, 400),
    extraInstructions: sanitizeLayerText(src.extraInstructions, 1000)
  };
}

export function mergeRolePrompts(overrideObj) {
  const src = (overrideObj && typeof overrideObj === 'object') ? overrideObj : {};
  const out = {};
  for (const role of ROLES) {
    const ov = src[role];
    const text = (ov && typeof ov === 'object' ? ov.prompt : ov);
    out[role] = {
      label: DEFAULT_ROLE_PROMPTS[role].label,
      prompt: sanitizeLayerText(text, 3000) || DEFAULT_ROLE_PROMPTS[role].prompt
    };
  }
  return out;
}

export function composePromptLayers({ role, adminPrompts, teacherCustom, contextState }) {
  const r = normalizeRole(role);
  const prompts = mergeRolePrompts(adminPrompts);
  const parts = [
    '[LAYER 2 — ADMIN ROLE BASE PROMPT: ' + prompts[r].label.toUpperCase() + ']\n' + prompts[r].prompt
  ];
  if (r === 'teacher' && teacherCustom && typeof teacherCustom === 'object') {
    const tc = sanitizeTeacherCustom(teacherCustom);
    const lines = [];
    if (tc.methodology) lines.push('- Preferred teaching methodology: ' + tc.methodology);
    if (tc.explanationStyle) lines.push('- Explanation style: ' + tc.explanationStyle);
    if (tc.proficiencyLevel) lines.push('- Student proficiency level: ' + tc.proficiencyLevel);
    if (tc.subjectFocus) lines.push('- Subject-specific requirements: ' + tc.subjectFocus);
    if (tc.materialFormats) lines.push('- Preferred formats/materials: ' + tc.materialFormats);
    if (tc.extraInstructions) lines.push('- Additional classroom instructions: ' + tc.extraInstructions);
    if (lines.length) {
      parts.push('[LAYER 3 — INDIVIDUAL TEACHER PREFERENCES (subordinate to System & Admin rules)]\n' + lines.join('\n'));
    }
  }
  if (contextState && typeof contextState === 'object') {
    const clines = [];
    if (contextState.originalQuery) clines.push('- Original objective/query: ' + sanitizeLayerText(contextState.originalQuery, 400));
    if (contextState.intent) clines.push('- Identified intent: ' + sanitizeLayerText(contextState.intent, 160));
    if (contextState.audience) clines.push('- Audience: ' + sanitizeLayerText(contextState.audience, 160));
    if (contextState.scope) clines.push('- Research scope/tradition: ' + sanitizeLayerText(contextState.scope, 240));
    if (contextState.format) clines.push('- Expected format/depth: ' + sanitizeLayerText(contextState.format, 200));
    if (Array.isArray(contextState.qaPairs) && contextState.qaPairs.length) {
      clines.push('- Clarifications already answered:');
      contextState.qaPairs.slice(-6).forEach((pair) => {
        if (pair && pair.a) {
          clines.push('  * ' + sanitizeLayerText(pair.q, 140) + ' -> ' + sanitizeLayerText(pair.a, 240));
        }
      });
    }
    if (clines.length) {
      parts.push('[LAYER 4 — ACCUMULATED CONVERSATION CONTEXT]\n' + clines.join('\n'));
    }
  }
  return parts.join('\n\n');
}
