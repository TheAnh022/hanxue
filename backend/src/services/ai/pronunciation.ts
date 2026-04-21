import { callClaude } from './claude.js';
import {
  PRONUNCIATION_SYSTEM_PROMPT,
  PronunciationReply,
  PronunciationVars,
} from './prompts/pronunciation.js';
import { buildPrompt } from '../../utils/sanitize.js';

export interface PronunciationInput {
  vars: PronunciationVars;
}

export async function analyzePronunciation(
  input: PronunciationInput,
): Promise<PronunciationReply> {
  const system = buildPrompt(
    PRONUNCIATION_SYSTEM_PROMPT,
    input.vars as unknown as Record<string, unknown>,
  );
  // No user-controlled message — all data already injected into system prompt.
  // Send a stable trigger to satisfy Anthropic API contract (must have at least 1 user message).
  const payload = JSON.stringify({ action: 'analyze' });
  return callClaude<PronunciationReply>('pronunciation', system, payload);
}
