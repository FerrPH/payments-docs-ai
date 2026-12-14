// The site's tools, written as an AI Connect ToolSource: an object with listTools and callTool.
// They run in the visitor's browser, so the site needs no MCP server and no backend.
// Every tool only reads, so each one carries readOnlyHint and runs without an approval card.

import { SECTIONS, DECLINE_CODES, FEES } from './docs.js';

const READ_ONLY = { readOnlyHint: true, idempotentHint: true, openWorldHint: false };

const TOOLS = [
  {
    name: 'search_docs',
    title: 'Search the docs',
    description:
      'Search the Orbita Pay docs by keywords and get the sections that match best, with their id and a short excerpt. Search in English, the language of the docs.',
    annotations: READ_ONLY,
    inputSchema: {
      type: 'object',
      properties: { query: { type: 'string', description: 'Keywords, such as "webhook retries" or "pix expiry".' } },
      required: ['query'],
      additionalProperties: false,
    },
  },
  {
    name: 'read_section',
    title: 'Read a docs section',
    description: `Read the full text of one section of the docs. Section ids: ${SECTIONS.map((s) => s.id).join(', ')}.`,
    annotations: READ_ONLY,
    inputSchema: {
      type: 'object',
      properties: { id: { type: 'string', enum: SECTIONS.map((s) => s.id) } },
      required: ['id'],
      additionalProperties: false,
    },
  },
  {
    name: 'explain_decline_code',
    title: 'Explain a decline code',
    description:
      'Explain a decline_code of a declined payment: what it means, whether to retry, and a message to show the customer.',
    annotations: READ_ONLY,
    inputSchema: {
      type: 'object',
      properties: { code: { type: 'string', description: 'The decline_code, such as insufficient_funds.' } },
      required: ['code'],
      additionalProperties: false,
    },
  },
  {
    name: 'estimate_fee',
    title: 'Estimate a fee',
    description:
      'Work out the Orbita Pay fee and the net amount of one paid payment in Brazil, by method and installments. Amounts in reais, such as 150.00.',
    annotations: READ_ONLY,
    inputSchema: {
      type: 'object',
      properties: {
        amount: { type: 'number', description: 'Payment amount in BRL, such as 150.00.' },
        method: { type: 'string', enum: ['card', 'pix', 'boleto'] },
        installments: { type: 'integer', minimum: 1, maximum: 12, description: 'Card only. Default 1.' },
      },
      required: ['amount', 'method'],
      additionalProperties: false,
    },
  },
];

const words = (text) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').match(/[a-z0-9_]+/g) ?? [];

function searchDocs({ query }) {
  const terms = [...new Set(words(String(query ?? '')))].filter((t) => t.length > 2);
  if (terms.length === 0) return 'Give at least one keyword of 3 letters or more.';
  const scored = SECTIONS.map((section) => {
    const title = words(section.title);
    const body = words(section.body);
    const score = terms.reduce(
      (sum, t) => sum + title.filter((w) => w.startsWith(t)).length * 3 + body.filter((w) => w.startsWith(t)).length,
      0,
    );
    return { section, score };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
  if (scored.length === 0) return `No section matches "${query}". Sections: ${SECTIONS.map((s) => s.id).join(', ')}.`;
  return scored
    .map(({ section }) => `[${section.id}] ${section.title}\n${section.body.split('\n').slice(0, 2).join(' ')}`)
    .join('\n\n');
}

function readSection({ id }) {
  const section = SECTIONS.find((s) => s.id === id);
  if (!section) throw new Error(`There is no section ${id}. Sections: ${SECTIONS.map((s) => s.id).join(', ')}.`);
  return `[${section.id}] ${section.title}\n${section.body}`;
}

function explainDeclineCode({ code }) {
  const key = String(code ?? '').trim().toLowerCase();
  const entry = DECLINE_CODES[key];
  if (!entry) throw new Error(`Unknown decline code ${code}. Known codes: ${Object.keys(DECLINE_CODES).join(', ')}.`);
  return `${key}\nMeaning: ${entry.meaning}\nRetry: ${entry.retry}\nMessage for the customer: ${entry.customer_message}`;
}

const brl = (value) => `R$ ${value.toFixed(2).replace('.', ',')}`;

function estimateFee({ amount, method, installments = 1 }) {
  const value = Number(amount);
  if (!Number.isFinite(value) || value <= 0) throw new Error('amount must be a positive number of reais.');
  const rule = FEES.BR[method];
  if (!rule) throw new Error('method must be card, pix or boleto.');
  const n = method === 'card' ? Math.min(12, Math.max(1, Math.round(Number(installments) || 1))) : 1;
  const percent = rule.percent + (method === 'card' ? rule.installmentPercent * (n - 1) : 0);
  const fee = Math.round((value * percent) / 100 * 100) / 100 + rule.fixed;
  const lines = [
    `Amount: ${brl(value)} by ${method}${method === 'card' ? ` in ${n} installment${n > 1 ? 's' : ''}` : ''}`,
    percent ? `Rate: ${percent.toFixed(2)}%${rule.fixed ? ` + ${brl(rule.fixed)}` : ''}` : `Rate: ${brl(rule.fixed)} flat`,
    `Fee: ${brl(fee)}`,
    `Net to the merchant: ${brl(value - fee)}`,
    'Rule source: section fees. Declined and expired payments are free.',
  ];
  return lines.join('\n');
}

const HANDLERS = {
  search_docs: searchDocs,
  read_section: readSection,
  explain_decline_code: explainDeclineCode,
  estimate_fee: estimateFee,
};

export const docsTools = {
  async listTools() {
    return TOOLS;
  },
  async callTool(name, args) {
    const handler = HANDLERS[name];
    if (!handler) throw new Error(`Unknown tool ${name}.`);
    return handler(args ?? {});
  },
};
