import test from 'node:test';
import assert from 'node:assert/strict';
import { createApplicationSchema, updateApplicationStatusSchema } from '../schemas/certSchemas.js';

test('Certification Application Schema Validation', () => {
  // Valid payload
  const validPayload = {
    company_name: 'Tata Steel Tubes Ltd.',
    product_details: 'High-frequency ERW structural steel pipes for construction.',
    target_is_number: 'IS 1786:2008',
    factory_address: 'Plot 42, Jamshedpur Industrial Zone, Jharkhand',
    contact_person: 'Rajesh Kumar',
    contact_phone: '+91-9876543210',
    production_capacity: '500 MT / month',
    test_facilities: 'Universal Tensile Testing machine, Spectrometer, Hydrostatic test bench',
  };

  const parsed = createApplicationSchema.safeParse(validPayload);
  assert.equal(parsed.success, true, 'Valid application payload should pass schema validation');

  // Missing company name
  const invalidPayload = {
    company_name: '',
    product_details: 'Short',
    target_is_number: '',
  };
  const invalidParsed = createApplicationSchema.safeParse(invalidPayload);
  assert.equal(invalidParsed.success, false, 'Invalid payload should fail schema validation');
});

test('Update Application Status Schema Validation', () => {
  const validStatus = updateApplicationStatusSchema.safeParse({ status: 'Under Review' });
  assert.equal(validStatus.success, true, 'Under Review status should be valid');

  const validApproved = updateApplicationStatusSchema.safeParse({ status: 'Approved' });
  assert.equal(validApproved.success, true, 'Approved status should be valid');

  const invalidStatus = updateApplicationStatusSchema.safeParse({ status: 'UnknownStatus' });
  assert.equal(invalidStatus.success, false, 'Invalid status enum should fail');
});
