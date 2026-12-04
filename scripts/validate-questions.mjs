// Validates src/data/questions.json against the schema in .kiro/steering/content-rules.md.
// Plain Node, no dependencies. Exits with code 1 on any error so the Kiro hook reports it.
// Usage: node scripts/validate-questions.mjs [path-to-json]
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const file = resolve(process.cwd(), process.argv[2] ?? 'src/data/questions.json');
const errors = [];
const warnings = [];
const fail = (id, msg) => errors.push(`${id}: ${msg}`);
const warn = (id, msg) => warnings.push(`${id}: ${msg}`);

let data;
try {
  data = JSON.parse(readFileSync(file, 'utf8'));
} catch (e) {
  console.error(`Cannot read or parse ${file}: ${e.message}`);
  process.exit(1);
}
if (!Array.isArray(data)) {
  console.error('questions.json must be an array of questions');
  process.exit(1);
}

const seen = new Set();
for (const [i, q] of data.entries()) {
  const id = typeof q?.id === 'string' ? q.id : `#${i}`;
  if (seen.has(id)) fail(id, 'duplicate id');
  seen.add(id);

  if (!/^n[12]-q\d+$/.test(id)) fail(id, 'id must look like n1-q3');
  if (q.night !== 1 && q.night !== 2) fail(id, 'night must be 1 or 2');
  else if (!id.startsWith(`n${q.night}-`)) fail(id, `id does not match night ${q.night}`);

  for (const key of ['topic', 'prompt', 'explanation']) {
    if (typeof q[key] !== 'string' || !q[key].trim()) fail(id, `missing ${key}`);
  }

  if (q.type === 'choice') {
    if (!Array.isArray(q.options) || q.options.length !== 4) {
      fail(id, 'choice question needs exactly 4 options');
    } else if (new Set(q.options.map((o) => String(o).trim())).size !== 4) {
      fail(id, 'options must be distinct');
    }
    if (!Number.isInteger(q.answerIndex) || q.answerIndex < 0 || q.answerIndex > 3) {
      fail(id, 'answerIndex must be an integer from 0 to 3');
    }
  } else if (q.type === 'numeric') {
    if (typeof q.answer !== 'number' || !Number.isFinite(q.answer)) {
      fail(id, 'numeric question needs a numeric answer');
    }
    if ('tolerance' in q && !(typeof q.tolerance === 'number' && q.tolerance >= 0)) {
      fail(id, 'tolerance must be a number >= 0');
    }
    if ('options' in q) fail(id, 'numeric question must not have options');
  } else {
    fail(id, 'type must be "choice" or "numeric"');
  }

  // Style rule from content-rules.md: 1 to 3 sentences. A warning, not an error.
  const sentences = String(q.explanation ?? '').split(/(?<=[.!?])\s+/).filter(Boolean).length;
  if (sentences > 3) warn(id, `explanation has ${sentences} sentences (aim for 3 or fewer)`);
}

const perNight = { 1: 0, 2: 0 };
for (const q of data) if (q?.night in perNight) perNight[q.night] += 1;

for (const w of warnings) console.warn(`warning  ${w}`);
if (errors.length) {
  for (const e of errors) console.error(`error    ${e}`);
  console.error(`\n${errors.length} problem(s) in ${data.length} questions.`);
  process.exit(1);
}
console.log(`OK: ${data.length} questions valid (Night I: ${perNight[1]}, Night II: ${perNight[2]}).`);
