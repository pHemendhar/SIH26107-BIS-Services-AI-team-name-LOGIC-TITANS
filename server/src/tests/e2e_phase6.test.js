import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = 'http://localhost:5000/api';

test('E2E Phase 6: Public Certifications Verification Endpoint', async () => {
  // 1. Fetch all certifications
  const resAll = await fetch(`${BASE_URL}/certifications/check`);
  assert.equal(resAll.status, 200);
  const dataAll = await resAll.json();
  assert.ok(Array.isArray(dataAll.data));
  assert.ok(dataAll.data.length >= 10, 'Should have at least 10 seed certification records');

  // 2. Query by license number
  const resLicense = await fetch(`${BASE_URL}/certifications/check?license=CM/L-8400123456`);
  assert.equal(resLicense.status, 200);
  const dataLicense = await resLicense.json();
  assert.equal(dataLicense.data.length, 1);
  assert.equal(dataLicense.data[0].company_name, 'Havells India Limited');
  assert.equal(dataLicense.data[0].standard_is_number, 'IS 1293:2019');
  assert.equal(dataLicense.data[0].scheme_type, 'ISI');

  // 3. Query by company name
  const resCompany = await fetch(`${BASE_URL}/certifications/check?company=Samsung`);
  assert.equal(resCompany.status, 200);
  const dataCompany = await resCompany.json();
  assert.equal(dataCompany.data.length, 1);
  assert.equal(dataCompany.data[0].scheme_type, 'CRS');
  assert.equal(dataCompany.data[0].status, 'Active');

  // 4. Query with status filter (Expired)
  const resExpired = await fetch(`${BASE_URL}/certifications/check?status=Expired`);
  assert.equal(resExpired.status, 200);
  const dataExpired = await resExpired.json();
  assert.ok(dataExpired.data.some(r => r.status === 'Expired'));
});

test('E2E Phase 6: Manufacturer & Admin Certification Application Workflow', async () => {
  // 1. Log in as Manufacturer
  const loginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'manufacturer@tata.com',
      password: 'Manufacturer@123',
    }),
  });
  assert.equal(loginRes.status, 200);
  const loginData = await loginRes.json();
  const mfrToken = loginData.data.token;
  assert.ok(mfrToken, 'Manufacturer token should be received');

  // 2. Submit new Certification Application
  const newAppPayload = {
    company_name: 'Tata Steel Tubes Division',
    target_is_number: 'IS 1786:2008',
    product_details: 'High strength thermo-mechanically treated reinforcement steel bars for earthquake resistant constructions.',
    factory_address: 'Plot 10, Kalinganagar Industrial Complex, Odisha',
    contact_person: 'Anil Deshmukh',
    contact_phone: '+91-9876501234',
    production_capacity: '10,000 MT/month',
    test_facilities: 'Universal Tensile Testing Bench, Spectrometric Carbon Analyzer',
  };

  const submitRes = await fetch(`${BASE_URL}/certifications/applications`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${mfrToken}`,
    },
    body: JSON.stringify(newAppPayload),
  });
  assert.equal(submitRes.status, 201);
  const submitData = await submitRes.json();
  const createdAppId = submitData.data.id;
  assert.ok(createdAppId, 'Created application ID should exist');
  assert.equal(submitData.data.status, 'Pending');

  // 3. Manufacturer retrieves their applications
  const mfrAppsRes = await fetch(`${BASE_URL}/certifications/applications`, {
    headers: { 'Authorization': `Bearer ${mfrToken}` },
  });
  assert.equal(mfrAppsRes.status, 200);
  const mfrAppsData = await mfrAppsRes.json();
  const foundApp = mfrAppsData.data.find(a => a.id === createdAppId);
  assert.ok(foundApp, 'Manufacturer should see their submitted application');

  // 4. Log in as BIS Admin
  const adminLoginRes = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@bis.gov.in',
      password: 'AdminPassword@123',
    }),
  });
  assert.equal(adminLoginRes.status, 200);
  const adminLoginData = await adminLoginRes.json();
  const adminToken = adminLoginData.data.token;

  // 5. Admin fetches all applications
  const adminAppsRes = await fetch(`${BASE_URL}/certifications/applications`, {
    headers: { 'Authorization': `Bearer ${adminToken}` },
  });
  assert.equal(adminAppsRes.status, 200);
  const adminAppsData = await adminAppsRes.json();
  assert.ok(adminAppsData.data.some(a => a.id === createdAppId));

  // 6. Admin updates application status to "Approved"
  const updateRes = await fetch(`${BASE_URL}/certifications/applications/${createdAppId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ status: 'Approved' }),
  });
  assert.equal(updateRes.status, 200);
  const updateData = await updateRes.json();
  assert.equal(updateData.data.status, 'Approved');

  // 7. Verify Admin Analytics endpoint
  const analyticsRes = await fetch(`${BASE_URL}/admin/analytics`, {
    headers: { 'Authorization': `Bearer ${adminToken}` },
  });
  assert.equal(analyticsRes.status, 200);
  const analyticsData = await analyticsRes.json();
  assert.ok(analyticsData.data.totals.standards >= 15);
  assert.ok(analyticsData.data.totals.certifications >= 10);
});
