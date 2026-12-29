import test from 'node:test';
import assert from 'node:assert/strict';
import {parseCommand} from '../dist/parser.js';

// Synthetic boundary cases. Each checks the structured result and the review cues.
const cases = [
  ['Kalpana 2 tiffins at 80', 'today', 'Lunch'],
  ['कल्याणी २ टिफिन ८० रुपये', 'today', 'Lunch'],
  ['Praatik 2 tiffins at 80', 'today', 'Lunch'],
  ['Tomorrow Kalpana 2 tiffins at 80', 'tomorrow', 'Lunch'],
  ['Kal Rahul 2 tiffins at 80', 'ambiguous', 'Lunch'],
  ['कल राहुल को दो टिफिन ८० रुपये', 'ambiguous', 'Lunch'],
  ['उद्या स्नेहाला दोन डबे प्रत्येकी ८० रुपये रात्री', 'tomorrow', 'Dinner'],
  ['Udya Rahul la don dabbe pratyeki 80 rupaye raat', 'tomorrow', 'Dinner'],
  ['Tomorrow Rahul two tiffins at 80 dinner', 'tomorrow', 'Dinner'],
];
for (const [text, day, slot] of cases) {
  test(text, () => {
    const {order, warnings} = parseCommand(text, null, '2026-12-31');
    assert.equal(order.date, day === 'today' ? '2026-12-31' : '2027-01-01');
    assert.equal(order.slot, slot);
    assert.equal(order.price, 80);
    assert.equal(order.quantity, 2);
    assert.equal(warnings.some(w => w.includes('yesterday')), day === 'ambiguous');
    assert.equal(warnings.some(w => w.startsWith('No supported date')), day === 'today');
  });
}
