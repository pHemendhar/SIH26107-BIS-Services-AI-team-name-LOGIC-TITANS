import test from 'node:test';
import assert from 'node:assert/strict';
import { feedbackSchema } from '../schemas/chatSchemas.js';

test('Feedback Schema Validation', () => {
  const validHelpful = feedbackSchema.safeParse({
    question: 'What is IS 1293:2019?',
    rating: 'helpful',
    comment: 'Very accurate response with proper safety limits!',
  });
  assert.equal(validHelpful.success, true, 'Helpful rating should pass validation');

  const validUnhelpful = feedbackSchema.safeParse({
    question: 'How do I test helmets?',
    rating: 'unhelpful',
  });
  assert.equal(validUnhelpful.success, true, 'Unhelpful rating without comment should pass validation');

  const invalidRating = feedbackSchema.safeParse({
    question: 'Test',
    rating: 'super-helpful',
  });
  assert.equal(invalidRating.success, false, 'Invalid rating enum should fail validation');
});
