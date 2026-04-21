import { callClaude, HistoryMsg } from './claude.js';
import {
  CONVERSATION_SYSTEM_PROMPT,
  ConversationReply,
  ConversationVars,
} from './prompts/conversation.js';
import { buildPrompt, sanitizeUserInput } from '../../utils/sanitize.js';

export interface ConversationTurnInput {
  userMessage: string;
  turnNumber: number;
  hintRequested?: boolean;
  vars: ConversationVars;
  history: HistoryMsg[];
}

export async function generateConversationReply(
  input: ConversationTurnInput,
): Promise<ConversationReply> {
  const system = buildPrompt(CONVERSATION_SYSTEM_PROMPT, input.vars as unknown as Record<string, unknown>);
  const userPayload = JSON.stringify({
    message: sanitizeUserInput(input.userMessage),
    turn_number: input.turnNumber,
    hint_requested: !!input.hintRequested,
  });
  return callClaude<ConversationReply>(
    'conversation',
    system,
    userPayload,
    input.history,
  );
}
