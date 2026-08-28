import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { signToken, verifyToken } from '../utils/jwt.js';

test('Password Hashing & Comparison', async () => {
  const plainPassword = 'SecurePassword@123';
  const hash = await hashPassword(plainPassword);

  assert.ok(hash, 'Hash should be generated');
  assert.notEqual(hash, plainPassword, 'Hash should not match plain password');

  const isMatch = await comparePassword(plainPassword, hash);
  assert.equal(isMatch, true, 'Correct password should match hash');

  const isWrongMatch = await comparePassword('WrongPassword', hash);
  assert.equal(isWrongMatch, false, 'Incorrect password should fail match');
});

test('JWT Token Generation & Verification', () => {
  const payload = { id: 42, role: 'manufacturer' };
  const token = signToken(payload);

  assert.ok(token, 'JWT token should be signed');
  assert.equal(typeof token, 'string', 'Token should be a string');

  const decoded = verifyToken(token);
  assert.ok(decoded, 'Token should be successfully verified');
  assert.equal(decoded.id, 42, 'Decoded ID should match payload');
  assert.equal(decoded.role, 'manufacturer', 'Decoded role should match payload');

  const invalidToken = verifyToken('invalid.token.string');
  assert.equal(invalidToken, null, 'Invalid token should return null');
});
