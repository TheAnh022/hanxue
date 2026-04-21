import Anthropic from '@anthropic-ai/sdk';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { extractJson } from '../../utils/sanitize.js';
import { ServiceUnavailable } from '../../utils/errors.js';

export type ModuleType = 'conversation' | 'grammar' | 'pronunciation' | 'personalized';

interface ModuleConfig {
  model: string;
  max_tokens: number;
  temperature: number;
}

export const MODEL_CONFIG: Record<ModuleType, ModuleConfig> = {
  conversation: { model: env.CLAUDE_MODEL, max_tokens: 800, temperature: 0.7 },
  grammar: { model: env.CLAUDE_MODEL, max_tokens: 1000, temperature: 0.1 },
  pronunciation: { model: env.CLAUDE_MODEL, max_tokens: 800, temperature: 0.1 },
  personalized: { model: env.CLAUDE_MODEL, max_tokens: 1200, temperature: 0.4 },
};

export interface HistoryMsg {
  role: 'user' | 'assistant';
  content: string;
}

const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });

const MAX_HISTORY = 10;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function callClaude<T = unknown>(
  moduleType: ModuleType,
  systemPrompt: string,
  userMessage: string,
  history: HistoryMsg[] = [],
  attempt = 0,
): Promise<T> {
  const cfg = MODEL_CONFIG[moduleType];
  const messages = [
    ...history.slice(-MAX_HISTORY),
    { role: 'user' as const, content: userMessage },
  ];

  try {
    const response = await client.messages.create({
      model: cfg.model,
      max_tokens: cfg.max_tokens,
      temperature: cfg.temperature,
      system: systemPrompt,
      messages,
    });

    const block = response.content[0];
    if (!block || block.type !== 'text') {
      throw new Error('No text block in Claude response');
    }
    return extractJson<T>(block.text);
  } catch (err: unknown) {
    const e = err as { status?: number; message?: string };
    logger.warn('Claude call failed', { module: moduleType, status: e.status, msg: e.message });

    if ((e.status === 529 || e.status === 503) && attempt < 1) {
      await sleep(800);
      return callClaude<T>(moduleType, systemPrompt, userMessage, history, attempt + 1);
    }
    if (e.status === 429 && attempt < 2) {
      await sleep(2000 * (attempt + 1));
      return callClaude<T>(moduleType, systemPrompt, userMessage, history, attempt + 1);
    }
    throw ServiceUnavailable('AI tạm thời không khả dụng');
  }
}
