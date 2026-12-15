// The UI walk's cadence knob through the improvement dial (spec 59, A2): readUiKnobs takes `Improve:` the same way
// every other reader does (scripts/__tests__/improve-readers.test.mjs covers those). Split out so this file prunes
// alongside ui-walk.mjs — the contract is moot once the walk is gone. node:test, no deps, no git, no network.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readUiKnobs } from '../ui-walk.mjs';

const posture = (lines) => ['# Bearings', '', '## Plan expansion posture', '', ...lines, ''].join('\n');

describe('no dial line reads gentle: the UI walk runs as it did', () => {
  it('a target with no cadence line walks at critique, as before the dial', () => {
    const ui = readUiKnobs('**UI:** `url https://example.invalid`');
    assert.equal(ui.cadence, 'critique');
    assert.deepEqual(ui.walks, { critique: true, iterate: false });
  });
});

describe('the dial moves the UI walk', () => {
  it('bold: both UI walks', () => {
    const bold = posture(['- Improve: bold']);
    const ui = readUiKnobs(`${bold}\n**UI:** \`url https://example.invalid\`\n`);
    assert.deepEqual(ui.walks, { critique: true, iterate: true });
  });
});

describe('a knob line of its own beats the dial', () => {
  it('UI cadence: a line wins, none walks nothing, and no target walks nothing whatever the dial', () => {
    const bold = posture(['- Improve: bold']);
    assert.deepEqual(readUiKnobs(`${bold}\n**UI:** \`url https://example.invalid\`\n\n**UI cadence:** \`iterate\`\n`).walks, { critique: false, iterate: true });
    assert.deepEqual(readUiKnobs(`${bold}\n**UI:** \`url https://example.invalid\`\n\n**UI cadence:** \`none\`\n`).walks, { critique: false, iterate: false });
    assert.deepEqual(readUiKnobs(bold).walks, { critique: false, iterate: false });
  });
});
