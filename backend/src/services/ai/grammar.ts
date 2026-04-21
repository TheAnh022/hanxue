import { callClaude } from './claude.js';
import {
  GRAMMAR_SYSTEM_PROMPT,
  GrammarReply,
  GrammarVars,
} from './prompts/grammar.js';
import { buildPrompt, sanitizeUserInput } from '../../utils/sanitize.js';

export type GrammarFocus = 'grammar' | 'vocabulary' | 'all';

export interface GrammarInput {
  sentence: string;
  context?: string;
  focus?: GrammarFocus;
  vars: GrammarVars;
}

export async function checkGrammar(input: GrammarInput): Promise<GrammarReply> {
  const system = buildPrompt(GRAMMAR_SYSTEM_PROMPT, input.vars as unknown as Record<string, unknown>);
  const payload = JSON.stringify({
    sentence: sanitizeUserInput(input.sentence),
    context: sanitizeUserInput(input.context ?? ''),
    focus: input.focus ?? 'all',
  });
  return callClaude<GrammarReply>('grammar', system, payload);
}
