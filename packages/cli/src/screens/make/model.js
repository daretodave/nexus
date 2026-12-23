// What the Make screen says, from what the server read (GET /api/idea) and the session's own channel. Pure: every
// word about progress stands on a file, a tick or a commit, never on a timer.
import { useState } from 'react';

export const useApplePlatform = () => useState(() => typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || ''))[0];

/** A few to press when the page is blank: small, personal, each good as one page. */
export const SPARKS = [
  { t: 'A birthday page for a friend', idea: 'A birthday page for a friend: a cake with candles I can blow out by clicking, and a place where I write what I love about them.' },
  { t: 'Split a trip fairly', idea: 'Split the costs of a trip between friends: who paid for what, and at the end the fewest payments that make it even.' },
  { t: 'A calm focus timer', idea: 'A calm focus timer that looks like the sky: it moves from dawn to night while I work, and shows how many days in a row I kept at it.' },
  { t: 'What can I cook tonight', idea: 'A box for my own recipes, and a way to tick what is in the fridge and see which of them I can cook tonight.' },
];

/** Where it stands: 'read' | 'write' | 'build' | 'stuck' | 'ready'. */
export function stageOf(made) {
  if (!made) return null;
  if (made.busy) return made.preview ? 'build' : made.spec?.title ? 'write' : 'read';
  return made.preview ? 'ready' : 'stuck';
}

const HEAD = { read: 'Reading your idea', write: 'Now making it', build: 'Taking shape', stuck: 'It stopped before there was something to see', ready: 'Here it is' };

export function headOf(made) {
  const s = stageOf(made);
  if (s === 'build' && made.versions.length) return 'Changing it';
  if (s === 'ready' && made.versions.length > 1) return 'Here it is, changed';
  return HEAD[s] || '';
}

const VERB = { Write: 'Writing', Edit: 'Shaping', MultiEdit: 'Shaping', Read: 'Reading', Glob: 'Looking around', Grep: 'Looking around', TodoWrite: 'Planning', Bash: 'Running a check' };
/** What it is doing now, in the plainest words, from its last tool call; null when it has made none. */
export function doingOf(transcript = []) {
  for (let i = transcript.length - 1; i >= 0; i -= 1) {
    const x = transcript[i];
    if (x.kind === 'user') return null;
    if (x.kind !== 'tool') continue;
    const verb = VERB[x.name] || 'Working';
    const file = /^(Write|Edit|MultiEdit|Read)$/.test(x.name) ? String(x.summary || '').split(/[\\/]/).pop().trim() : '';
    return file === 'spec.md' ? (x.name === 'Read' ? 'Reading what you asked for' : 'Writing down what you asked for') : file ? `${verb} ${file}` : verb;
  }
  return null;
}

/** Its last words to the person since they last spoke, or the error that stopped it. */
export function saidOf(transcript = []) {
  for (let i = transcript.length - 1; i >= 0; i -= 1) {
    const x = transcript[i];
    if (x.kind === 'user') return null;
    if (x.kind === 'error') return { text: x.text, error: true };
    if (x.kind === 'text' && x.text?.trim()) return { text: x.text.trim(), error: false };
  }
  return null;
}

/** "3 of 4 built", from spec.md's ticks; '' with no list. Built, not "works": only the person has tried it. */
export function doneLine(spec) {
  const all = spec?.does || [];
  if (!all.length) return '';
  const n = all.filter((d) => d.done).length;
  return n === all.length ? `All ${n} built` : `${n} of ${all.length} built`;
}
