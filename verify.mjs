// Check recorded observations with Node.js 18+ and no installed packages.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const file = process.argv[2] || new URL('./cases.json', import.meta.url);
const data = JSON.parse(readFileSync(file, 'utf8'));
const { texts, originalProposal, tests, rendered } = data;
const size = ids => ids.reduce((n, i) => n + texts[i].length, 0);
const sizes = groups => groups.map(size);
assert.equal(texts.length, 6);
assert.deepEqual(sizes(originalProposal.groups), [77, 74, 74]);
assert.equal(originalProposal.maxChars, 70);
assert.ok(sizes(originalProposal.groups).every(n => n > originalProposal.maxChars));
console.log('Rejected the original 70-character proposal:', sizes(originalProposal.groups));

// Check invariants at each boundary instead of implementing a second batcher.
assert.deepEqual(tests.map(t => [t.maxChars, t.maxBlocks]), [[70, 2], [77, 6], [200, 2]]);
for (const test of tests) {
  const { actual, expected, maxChars, maxBlocks, middleContext } = test;
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual.flat(), texts.map((_, i) => i), 'lost, repeated or reordered text');
  assert.deepEqual(sizes(actual), test.sizes);
  for (const [i, group] of actual.entries()) {
    assert.ok(group.length > 0 && group.length <= maxBlocks);
    assert.ok(size(group) <= maxChars, 'over budget');
    const next = actual[i + 1]?.[0];
    if (next !== undefined) {
      const full = group.length === maxBlocks;
      assert.ok(full || size(group) + texts[next].length > maxChars, 'premature split');
    }
  }
  // Context around batch index 1 in this sample.
  assert.deepEqual(middleContext.before, actual[0].slice(-2).map(i => texts[i]));
  assert.deepEqual(middleContext.after, [texts[actual[2][0]]]);
  console.log(maxChars, 'chars /', maxBlocks, 'blocks ->', test.sizes);
}

assert.equal(rendered.length, texts.length);
for (const r of rendered) {
  assert.ok(r.text.trim() && r.lang === 'zh-CN' && r.cls.split(' ').includes('cl-tr'));
}
assert.equal(data.sameNodesAfterRestore, true);
assert.equal(data.translationsRemoved, true);
console.log('OK   Six translations recorded. Restore checks present and true.');
