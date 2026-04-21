const MAX_LEN = 500;

export function sanitizeUserInput(input: unknown): string {
  if (typeof input !== 'string') return '';
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\$/g, '&#36;')
    .replace(/\{/g, '&#123;')
    .replace(/\}/g, '&#125;')
    .substring(0, MAX_LEN);
}

/**
 * Replace {{VAR}} tokens in a template with sanitized values.
 * Unknown variables are replaced with empty string (never leaked as literal).
 */
export function buildPrompt(
  template: string,
  variables: Record<string, unknown>,
): string {
  const escaped = Object.fromEntries(
    Object.entries(variables).map(([k, v]) => [k, sanitizeUserInput(String(v ?? ''))]),
  );
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => escaped[key] ?? '');
}

/**
 * Extract first JSON object/array from a Claude text response.
 * Claude sometimes wraps JSON in prose despite instructions — be defensive.
 */
export function extractJson<T = unknown>(raw: string): T {
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const match = trimmed.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (!match) throw new Error('No JSON found in AI response');
    return JSON.parse(match[0]) as T;
  }
}
