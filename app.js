import { SECTIONS } from './docs.js';
import { docsTools } from './tools.js';

// Draw the docs from the same content the AI tools read.
const toc = document.getElementById('toc');
const container = document.getElementById('sections');
for (const section of SECTIONS) {
  const link = document.createElement('a');
  link.href = `#${section.id}`;
  link.textContent = section.title;
  toc.append(link);

  const article = document.createElement('section');
  article.className = 'doc';
  article.id = section.id;
  const heading = document.createElement('h2');
  heading.textContent = section.title;
  article.append(heading);
  for (const line of section.body.split('\n')) {
    const p = document.createElement('p');
    p.textContent = line;
    article.append(p);
  }
  container.append(article);
}

// Instructions the visitor's model receives before the first question.
const SYSTEM = `You answer questions about Orbita Pay, a fictional payments API, for developers and merchants reading its docs.
Answer only from the docs, read with your tools: search_docs, then read_section for the full text. Use explain_decline_code for any decline code and estimate_fee for any fee calculation, never your own arithmetic.
Name the section you used, such as "(see Webhooks)".
If the docs do not cover the question, say so in one sentence and do not guess.
Answer in the language the visitor writes in, even though the docs are in English. Keep answers short, with code or field names in backticks.`;

const SUGGESTIONS = [
  'A payment was declined with do_not_honor. Should I retry?',
  'How much do I keep from a R$ 200 card sale in 3 installments?',
  'How do I check that a webhook really came from Orbita Pay?',
  'Quanto tempo o cliente tem para pagar um Pix?',
];

const TOOL_LABELS = {
  search_docs: 'Searching the docs',
  read_section: 'Reading a section',
  explain_decline_code: 'Looking up the decline code',
  estimate_fee: 'Working out the fee',
};

for (const id of ['chat', 'search']) {
  const el = document.getElementById(id);
  el.setAttribute('system', SYSTEM);
  el.setAttribute('suggestions', JSON.stringify(SUGGESTIONS));
  el.setAttribute('tool-labels', JSON.stringify(TOOL_LABELS));
  el.tools = docsTools;
}

const chat = document.getElementById('chat');
chat.setAttribute('heading', 'Orbita Pay docs assistant');
chat.setAttribute('intro', 'Ask about payments, fees, declines or webhooks');
chat.setAttribute('placeholder', 'Ask the docs');
