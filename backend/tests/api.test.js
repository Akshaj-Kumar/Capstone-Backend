const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: __dirname + '/../.env' });
process.env.NODE_ENV = 'test';

const app = require('../server');
const User = require('../models/User');
const Pet = require('../models/Pet');
const Application = require('../models/Application');
const Favourite = require('../models/Favourite');

let server;
let baseUrl;

const request = async (path, options = {}) => {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    }
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
};

describe('PawHome API Capstone Integration Tests', () => {
  let shelterToken;
  let shelterRefresh;
  let adopterToken;
  let adopter2Token;
  let adminToken;
  let createdPetId;
  let createdAppId;

  before(async () => {
    const testUri = process.env.MONGO_TEST_URI || 'mongodb://127.0.0.1:27017/pawhome_test';
    await mongoose.connect(testUri);
    await Promise.all([
      User.deleteMany({}),
      Pet.deleteMany({}),
      Application.deleteMany({}),
      Favourite.deleteMany({})
    ]);

    // Sync indexes before running tests
    await Promise.all([
      User.syncIndexes(),
      Pet.syncIndexes(),
      Application.syncIndexes(),
      Favourite.syncIndexes()
    ]);

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}/api`;
  });

  after(async () => {
    await Promise.all([
      User.deleteMany({}),
      Pet.deleteMany({}),
      Application.deleteMany({}),
      Favourite.deleteMany({})
    ]);
    await mongoose.connection.close();
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/health returns 200 OK', async () => {
    const res = await request('/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('registers adopter and shelter with bcrypt hashing and returns JWT tokens', async () => {
    const shelterRes = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Shelter Rep',
        email: 'testshelter@pawhome.com',
        password: 'password123',
        role: 'shelter',
        shelterName: 'Test Paws Rescue',
        phone: '555-1000',
        address: 'Austin, TX'
      })
    });
    assert.equal(shelterRes.status, 201);
    assert.ok(shelterRes.body.data.accessToken);
    assert.ok(shelterRes.body.data.refreshToken);
    assert.ok(shelterRes.body.data.user._id);
    assert.equal(shelterRes.body.data.user.role, 'shelter');
    shelterToken = shelterRes.body.data.accessToken;
    shelterRefresh = shelterRes.body.data.refreshToken;

    // Verify password is hashed in MongoDB
    const dbUser = await User.findOne({ email: 'testshelter@pawhome.com' }).select('+password');
    assert.notEqual(dbUser.password, 'password123');
    assert.ok(dbUser.password.startsWith('$2'));

    const adopterRes = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Test Adopter',
        email: 'testadopter@pawhome.com',
        password: 'password123',
        role: 'adopter'
      })
    });
    assert.equal(adopterRes.status, 201);
    adopterToken = adopterRes.body.data.accessToken;

    const adopter2Res = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Second Adopter',
        email: 'testadopter2@pawhome.com',
        password: 'password123',
        role: 'adopter'
      })
    });
    assert.equal(adopter2Res.status, 201);
    adopter2Token = adopter2Res.body.data.accessToken;

    // Admin cannot be self-registered directly via /register
    const fakeAdminRes = await request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Attempt Admin',
        email: 'fakeadmin@pawhome.com',
        password: 'password123',
        role: 'admin'
      })
    });
    assert.equal(fakeAdminRes.status, 201);
    assert.equal(fakeAdminRes.body.data.user.role, 'adopter');

    // Create real admin user in DB and login
    await User.create({
      name: 'Super Admin',
      email: 'testadmin@pawhome.com',
      password: 'password123',
      role: 'admin'
    });
    const adminLogin = await request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'testadmin@pawhome.com',
        password: 'password123'
      })
    });
    assert.equal(adminLogin.status, 200);
    adminToken = adminLogin.body.data.accessToken;
  });

  it('refreshes JWT access token and invalidates old refresh token', async () => {
    const refreshRes = await request('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken: shelterRefresh })
    });
    assert.equal(refreshRes.status, 200);
    assert.ok(refreshRes.body.data.accessToken);
    assert.ok(refreshRes.body.data.refreshToken);

    // Reusing rotated refresh token must fail with 401
    const replayRes = await request('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken: shelterRefresh })
    });
    assert.equal(replayRes.status, 401);

    shelterToken = refreshRes.body.data.accessToken;
    shelterRefresh = refreshRes.body.data.refreshToken;
  });

  it('enforces protected routes and RBAC permissions', async () => {
    // Unauthenticated
    const unauth = await request('/auth/me');
    assert.equal(unauth.status, 401);

    // Adopter forbidden from shelter routes
    const adopterCreatePet = await request('/pets', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adopterToken}` },
      body: JSON.stringify({ name: 'Nope' })
    });
    assert.equal(adopterCreatePet.status, 403);

    // Shelter forbidden from adopter favourites & admin routes
    const shelterFav = await request('/favourites', {
      headers: { Authorization: `Bearer ${shelterToken}` }
    });
    assert.equal(shelterFav.status, 403);

    const shelterAdmin = await request('/admin/users', {
      headers: { Authorization: `Bearer ${shelterToken}` }
    });
    assert.equal(shelterAdmin.status, 403);
  });

  it('supports Pet CRUD, search/filter by species, breed, age, and centralised error codes', async () => {
    // Validation error (400)
    const badPet = await request('/pets', {
      method: 'POST',
      headers: { Authorization: `Bearer ${shelterToken}` },
      body: JSON.stringify({ name: 'Missing Fields' })
    });
    assert.equal(badPet.status, 400);

    // Create pet
    const createRes = await request('/pets', {
      method: 'POST',
      headers: { Authorization: `Bearer ${shelterToken}` },
      body: JSON.stringify({
        name: 'Buddy',
        species: 'dog',
        breed: 'Golden Retriever',
        age: 2,
        gender: 'male',
        size: 'large',
        vaccinationStatus: 'fully vaccinated',
        photoUrl: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80',
        description: 'Friendly golden retriever who loves playing fetch in the yard.'
      })
    });
    assert.equal(createRes.status, 201);
    createdPetId = createRes.body.data.pet._id;

    // Filter by species, breed, minAge, maxAge
    const filterRes = await request('/pets?species=dog&breed=Golden&minAge=1&maxAge=3');
    assert.equal(filterRes.status, 200);
    assert.equal(filterRes.body.total, 1);
    assert.equal(filterRes.body.data.pets[0].name, 'Buddy');

    // Invalid ObjectId -> CastError 400
    const badId = await request('/pets/not-an-id');
    assert.equal(badId.status, 400);

    // Non-existent route -> 404
    const notFound = await request('/does-not-exist');
    assert.equal(notFound.status, 404);
  });

  it('manages favourites and adoption application approval workflow + aggregations', async () => {
    // Add favourite
    const favAdd = await request(`/favourites/${createdPetId}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${adopterToken}` }
    });
    assert.equal(favAdd.status, 201);

    const favList = await request('/favourites', {
      headers: { Authorization: `Bearer ${adopterToken}` }
    });
    assert.equal(favList.status, 200);
    assert.equal(favList.body.count, 1);

    // Submit application 1 & 2
    const app1 = await request('/applications', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adopterToken}` },
      body: JSON.stringify({
        petId: createdPetId,
        homeType: 'house',
        hasYard: true,
        reasonForAdoption: 'We have a large yard and work remotely.',
        contactPhone: '555-2222'
      })
    });
    assert.equal(app1.status, 201);
    createdAppId = app1.body.data.application._id;

    const app2 = await request('/applications', {
      method: 'POST',
      headers: { Authorization: `Bearer ${adopter2Token}` },
      body: JSON.stringify({
        petId: createdPetId,
        homeType: 'apartment',
        hasYard: false,
        reasonForAdoption: 'Looking for an active companion dog for daily runs.',
        contactPhone: '555-3333'
      })
    });
    assert.equal(app2.status, 201);

    // Shelter approves application 1
    const approveRes = await request(`/applications/${createdAppId}/status`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${shelterToken}` },
      body: JSON.stringify({
        status: 'approved',
        notesByShelter: 'Approved for meet and greet!'
      })
    });
    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.data.application.status, 'approved');

    // Pet should now be 'adopted'
    const petCheck = await request(`/pets/${createdPetId}`);
    assert.equal(petCheck.body.data.pet.status, 'adopted');

    // Second application should be auto-rejected
    const app2Check = await request(`/applications/${app2.body.data.application._id}`, {
      headers: { Authorization: `Bearer ${adopter2Token}` }
    });
    assert.equal(app2Check.status, 200);
    assert.equal(app2Check.body.data.application.status, 'rejected');

    // Shelter dashboard aggregation stats
    const shelterStats = await request('/shelter/dashboard/stats', {
      headers: { Authorization: `Bearer ${shelterToken}` }
    });
    assert.equal(shelterStats.status, 200);
    assert.equal(shelterStats.body.data.adoptionsPerMonth.length, 1);
    assert.equal(shelterStats.body.data.adoptionsPerMonth[0].adoptions, 1);
    assert.equal(shelterStats.body.data.petsBySpecies[0].species, 'dog');
    assert.equal(shelterStats.body.data.petsBySpecies[0].count, 1);

    // Admin stats aggregation
    const adminStats = await request('/admin/stats', {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    assert.equal(adminStats.status, 200);
    assert.equal(adminStats.body.data.summary.approvedApplications, 1);
    assert.equal(adminStats.body.data.speciesDistribution[0].species, 'dog');
  });
});
