// Tests for the weekly sweep's handling of untrusted feed text.
// Run: node --test scripts/test-weekly-sweep.mjs (part of npm run verify).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inert, matches } from './weekly-sweep.mjs';

test('feed text cannot ping anyone', () => {
  assert.ok(!/@[A-Za-z]/.test(inert('please review @maintainer and @org/team')));
  // GitHub decodes entities before it looks for mentions, so &commat;name would ping.
  assert.ok(!inert('please review &commat;maintainer').includes('&'));
});

test('feed text cannot carry links, images or HTML into the issue', () => {
  const out = inert('[click](https://evil.example) ![x](https://evil.example/p.png) <img src=x onerror=1> https://evil.example/a www.evil.example/b');
  assert.ok(!/https?:\/\/|www\./i.test(out));
  assert.ok(!/[[\]()<>!]/.test(out));
});

test('feed text cannot break out of its line or add headings', () => {
  const out = inert('first\n## Fake heading\r\n- [x] fake ticked lead\u2028more');
  assert.ok(!/[\r\n\u2028\u2029]/.test(out));
  assert.ok(!out.includes('#'));
});

test('feed text is shortened', () => {
  assert.ok(inert('a'.repeat(1000), 100).length <= 100);
});

test('terms match whole words, not fragments', () => {
  assert.ok(matches('An MCP server lets clients call tools'));
  assert.ok(matches('BerriAI LiteLLM proxy'));
  assert.ok(!matches('The array is sorted by fragment'));
  assert.ok(!matches('A rag doll'.replace('rag', 'ragged')));
});
