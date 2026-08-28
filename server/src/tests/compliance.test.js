import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = 'http://localhost:5000/api';

test('Compliance Engine: Fetch Standard Checklist', async () => {
  // Fetch checklist for IS 1293:2019
  const res = await fetch(`${BASE_URL}/compliance/checklist/IS 1293:2019`);
  assert.equal(res.status, 200);
  const data = await res.json();

  assert.ok(data.data);
  assert.equal(data.data.standard_is_number, 'IS 1293:2019');
  assert.ok(Array.isArray(data.data.checklist));
  assert.ok(data.data.checklist.length >= 5, 'Should contain at least 5 clauses');
  assert.ok(data.data.checklist[0].clause_title);
  assert.ok(data.data.checklist[0].guidance);
});

test('Compliance Engine: Evaluate Assessment & Readiness Score', async () => {
  // Submit complete compliant evaluation for IS 1293:2019
  const payload = {
    standard_is_number: 'IS 1293:2019',
    answers: {
      c1: 'compliant',
      c2: 'compliant',
      c3: 'compliant',
      c4: 'compliant',
      c5: 'compliant',
      c6: 'compliant',
    },
  };

  const res = await fetch(`${BASE_URL}/compliance/assess`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  assert.equal(res.status, 200);
  const data = await res.json();

  assert.equal(data.data.readiness_score, 100);
  assert.equal(data.data.eligible_to_apply, true);
  assert.equal(data.data.critical_gaps.length, 0);

  // Submit partial/deficient evaluation
  const partialPayload = {
    standard_is_number: 'IS 1293:2019',
    answers: {
      c1: 'compliant',
      c2: 'non_compliant', // critical
      c3: 'partial',
      c4: 'non_compliant', // critical
      c5: 'compliant',
      c6: 'compliant',
    },
  };

  const partialRes = await fetch(`${BASE_URL}/compliance/assess`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(partialPayload),
  });

  assert.equal(partialRes.status, 200);
  const partialData = await partialRes.json();

  assert.ok(partialData.data.readiness_score < 70);
  assert.ok(partialData.data.critical_gaps.length >= 1);
  assert.ok(partialData.data.recommendations.length >= 1);
});
