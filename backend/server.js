const express = require('express');
const mongoose = require('mongoose');
const { promisify } = require('util');
const {
  createHash,
  randomBytes,
  scrypt: scryptCallback,
  timingSafeEqual
} = require('crypto');
const { Activity, AdminRecord, Contact, Report, Session, User } = require('./server/models');

const app = express();
const scrypt = promisify(scryptCallback);
const SESSION_COOKIE = 'archie_session';
const SESSION_DURATION_MS = 8 * 60 * 60 * 1000;
const ACTIVITY_TYPES = new Set([
  'VISIT_SITE',
  'LOGIN',
  'LOGOUT',
  'VISIT_LANDING',
  'VISIT_DASHBOARD',
  'SWITCH_TAB',
  'GENERATE_BLUEPRINT',
  'ADD_CUSTOM_ROOM',
  'DELETE_ELEMENT',
  'REFINE_CONFIG',
  'SELECT_ROOM',
  'VIEW_ESTIMATES',
  'VIEW_ECO_AUDIT',
  'VIEW_RENDERS'
]);
const projects = new Map();
const memoryAdminRecords = new Map();
const memoryReports = new Map();
const memoryContacts = new Map();
let useMongoDb = false;

app.use(express.json({ limit: '32kb' }));

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

async function hashPassword(password) {
  const salt = randomBytes(16);
  const derivedKey = await scrypt(password, salt, 64);
  return `${salt.toString('hex')}:${derivedKey.toString('hex')}`;
}

async function verifyPassword(password, storedHash) {
  const [saltHex, keyHex] = storedHash.split(':');
  if (!saltHex || !keyHex) return false;
  const expectedKey = Buffer.from(keyHex, 'hex');
  const actualKey = await scrypt(password, Buffer.from(saltHex, 'hex'), expectedKey.length);
  return actualKey.length === expectedKey.length && timingSafeEqual(actualKey, expectedKey);
}

function getCookie(req, name) {
  const cookies = (req.headers.cookie || '').split(';');
  for (const cookie of cookies) {
    const separator = cookie.indexOf('=');
    if (separator < 0) continue;
    if (cookie.slice(0, separator).trim() === name) {
      return decodeURIComponent(cookie.slice(separator + 1).trim());
    }
  }
  return null;
}

function setSessionCookie(res, token) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_DURATION_MS / 1000}${secure}`
  );
}

function clearSessionCookie(res) {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secure}`
  );
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    email: user.email,
    role: user.role
  };
}

async function createSession(user, res) {
  const token = randomBytes(32).toString('base64url');
  await Session.create({
    tokenHash: hashToken(token),
    user: user._id,
    expiresAt: new Date(Date.now() + SESSION_DURATION_MS)
  });
  setSessionCookie(res, token);
}

async function requireAuth(req, res, next) {
  const token = getCookie(req, SESSION_COOKIE);
  if (!token) {
    return res.status(401).json({ error: 'Please sign in to continue' });
  }

  const session = await Session.findOne({
    tokenHash: hashToken(token),
    expiresAt: { $gt: new Date() }
  }).populate('user', 'email role');

  if (!session || !session.user) {
    clearSessionCookie(res);
    return res.status(401).json({ error: 'Your session has expired; please sign in again' });
  }

  req.user = session.user;
  req.session = session;
  return next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  return next();
}

function validEmail(email) {
  return typeof email === 'string'
    && email.length <= 254
    && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' });
});

app.post('/api/auth/signup', async (req, res) => {
  const { email, password } = req.body || {};
  if (!validEmail(email) || typeof password !== 'string' || password.length < 12 || password.length > 128) {
    return res.status(400).json({ error: 'Enter a valid email and a password of 12 to 128 characters' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await hashPassword(password);
  try {
    const user = await User.create({ email: normalizedEmail, passwordHash, role: 'user' });
    await createSession(user, res);
    return res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ error: 'An account with this email already exists' });
    }
    throw error;
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!validEmail(email) || typeof password !== 'string') {
    return res.status(400).json({ error: 'Enter a valid email and password' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Email or password is incorrect' });
  }

  await createSession(user, res);
  return res.json({ user: publicUser(user) });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

app.post('/api/auth/logout', requireAuth, async (req, res) => {
  await Session.deleteOne({ _id: req.session._id });
  clearSessionCookie(res);
  return res.status(204).end();
});

app.post('/api/activities', requireAuth, async (req, res) => {
  const { type, details = {} } = req.body || {};
  if (typeof type !== 'string' || !ACTIVITY_TYPES.has(type)) {
    return res.status(400).json({ error: 'Unsupported activity type' });
  }
  if (typeof details !== 'object' || details === null || Array.isArray(details)) {
    return res.status(400).json({ error: 'Activity details must be an object' });
  }
  if (JSON.stringify(details).length > 8000) {
    return res.status(413).json({ error: 'Activity details are too large' });
  }

  const activity = await Activity.create({ user: req.user._id, type, details });
  return res.status(201).json({
    id: activity._id.toString(),
    type: activity.type,
    details: activity.details,
    timestamp: activity.timestamp
  });
});

app.get('/api/admin/users', requireAuth, requireAdmin, async (req, res) => {
  const users = await User.find()
    .select('email role createdAt')
    .sort({ createdAt: -1 })
    .limit(500)
    .lean();
  return res.json({
    users: users.map((user) => ({
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    }))
  });
});

app.get('/api/admin/activities', requireAuth, requireAdmin, async (req, res) => {
  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const limit = Number.isInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 200) : 100;
  const requestedPage = Number.parseInt(req.query.page, 10);
  const page = Number.isInteger(requestedPage) ? Math.max(requestedPage, 1) : 1;
  const [activities, total] = await Promise.all([
    Activity.find()
      .populate('user', 'email')
      .sort({ timestamp: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Activity.countDocuments()
  ]);
  return res.json({
    activities: activities.map((activity) => ({
      id: activity._id.toString(),
      user: activity.user ? { id: activity.user._id.toString(), email: activity.user.email } : null,
      type: activity.type,
      details: activity.details,
      timestamp: activity.timestamp
    })),
    total,
    page,
    limit
  });
});

app.get('/api/admin/records', async (req, res) => {
  if (useMongoDb) {
    const records = await AdminRecord.find().sort({ createdAt: -1 }).lean();
    return res.json(records.map((record) => ({
      id: record._id.toString(),
      name: record.name,
      email: record.email,
      phone: record.phone,
      notes: record.notes,
      createdAt: record.createdAt
    })));
  }

  return res.json(Array.from(memoryAdminRecords.values()).sort((a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ));
});

app.post('/api/admin/records', async (req, res) => {
  const { name, email, phone = '', notes = '' } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
    return res.status(400).json({ error: 'A name of 1 to 100 characters is required' });
  }
  if (!validEmail(email) || email.length > 254) {
    return res.status(400).json({ error: 'A valid email is required' });
  }
  if (typeof phone !== 'string' || phone.length > 40 || typeof notes !== 'string' || notes.length > 2000) {
    return res.status(400).json({ error: 'Phone or notes exceed the allowed length' });
  }

  if (useMongoDb) {
    const record = await AdminRecord.create({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      notes: notes.trim()
    });
    return res.status(201).json({
      id: record._id.toString(),
      name: record.name,
      email: record.email,
      phone: record.phone,
      notes: record.notes,
      createdAt: record.createdAt
    });
  }

  const record = {
    id: randomBytes(16).toString('hex'),
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    notes: notes.trim(),
    createdAt: new Date().toISOString()
  };
  memoryAdminRecords.set(record.id, record);
  return res.status(201).json(record);
});

app.delete('/api/admin/records/:id', async (req, res) => {
  if (useMongoDb) {
    const result = await AdminRecord.deleteOne({ _id: req.params.id });
    if (!result.deletedCount) {
      return res.status(404).json({ error: 'Record not found' });
    }
  } else {
    if (!memoryAdminRecords.has(req.params.id)) {
      return res.status(404).json({ error: 'Record not found' });
    }
    memoryAdminRecords.delete(req.params.id);
  }
  return res.status(204).end();
});

app.get('/api/admin/reports', async (req, res) => {
  if (useMongoDb) {
    const reports = await Report.find().sort({ createdAt: -1 }).lean();
    return res.json(reports.map((report) => ({
      id: report._id.toString(),
      visitorId: report.visitorId,
      type: report.type,
      budget: report.budget,
      selections: report.selections,
      createdAt: report.createdAt
    })));
  }
  return res.json(Array.from(memoryReports.values()).sort((a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ));
});

app.post('/api/admin/reports', async (req, res) => {
  const { visitorId = '', type = 'USER_SELECTION', budget = null, selections = {} } = req.body || {};
  if (typeof visitorId !== 'string' || !visitorId.trim()) {
    return res.status(400).json({ error: 'visitorId is required' });
  }
  if (typeof selections !== 'object' || selections === null || Array.isArray(selections)) {
    return res.status(400).json({ error: 'selections must be an object' });
  }

  if (useMongoDb) {
    const report = await Report.create({ visitorId: visitorId.trim(), type, budget, selections });
    return res.status(201).json({
      id: report._id.toString(),
      visitorId: report.visitorId,
      type: report.type,
      budget: report.budget,
      selections: report.selections,
      createdAt: report.createdAt
    });
  }

  const report = {
    id: randomBytes(16).toString('hex'),
    visitorId: visitorId.trim(),
    type,
    budget,
    selections,
    createdAt: new Date().toISOString()
  };
  memoryReports.set(report.id, report);
  return res.status(201).json(report);
});

app.delete('/api/admin/reports/:id', async (req, res) => {
  if (useMongoDb) {
    const result = await Report.deleteOne({ _id: req.params.id });
    if (!result.deletedCount) return res.status(404).json({ error: 'Report not found' });
  } else {
    if (!memoryReports.has(req.params.id)) return res.status(404).json({ error: 'Report not found' });
    memoryReports.delete(req.params.id);
  }
  return res.status(204).end();
});

app.get('/api/admin/contacts', async (req, res) => {
  if (useMongoDb) {
    const contacts = await Contact.find().sort({ createdAt: -1 }).lean();
    return res.json(contacts.map((contact) => ({
      id: contact._id.toString(),
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      projectType: contact.projectType,
      message: contact.message,
      createdAt: contact.createdAt
    })));
  }
  return res.json(Array.from(memoryContacts.values()).sort((a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ));
});

app.post('/api/admin/contacts', async (req, res) => {
  const { name, email, phone = '', projectType = '', message = '' } = req.body || {};
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
    return res.status(400).json({ error: 'A valid name is required' });
  }
  if (!validEmail(email) || email.length > 254) {
    return res.status(400).json({ error: 'A valid email is required' });
  }
  if (typeof phone !== 'string' || phone.length > 40
    || typeof projectType !== 'string' || projectType.length > 100
    || typeof message !== 'string' || message.length > 3000) {
    return res.status(400).json({ error: 'One or more fields exceed the allowed length' });
  }

  if (useMongoDb) {
    const contact = await Contact.create({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      projectType: projectType.trim(),
      message: message.trim()
    });
    return res.status(201).json({
      id: contact._id.toString(),
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      projectType: contact.projectType,
      message: contact.message,
      createdAt: contact.createdAt
    });
  }

  const contact = {
    id: randomBytes(16).toString('hex'),
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    projectType: projectType.trim(),
    message: message.trim(),
    createdAt: new Date().toISOString()
  };
  memoryContacts.set(contact.id, contact);
  return res.status(201).json(contact);
});

app.delete('/api/admin/contacts/:id', async (req, res) => {
  if (useMongoDb) {
    const result = await Contact.deleteOne({ _id: req.params.id });
    if (!result.deletedCount) return res.status(404).json({ error: 'Contact not found' });
  } else {
    if (!memoryContacts.has(req.params.id)) return res.status(404).json({ error: 'Contact not found' });
    memoryContacts.delete(req.params.id);
  }
  return res.status(204).end();
});

app.get('/api/projects', (req, res) => {
  res.json(Array.from(projects.values()));
});

app.get('/api/projects/:id', (req, res) => {
  const project = projects.get(req.params.id);
  if (!project) {
    return res.status(404).json({ error: 'Project not found' });
  }
  return res.json(project);
});

app.post('/api/projects', (req, res) => {
  const { name, description = '', data = {} } = req.body || {};
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'A non-empty name is required' });
  }
  if (typeof description !== 'string' || typeof data !== 'object' || data === null || Array.isArray(data)) {
    return res.status(400).json({ error: 'description must be a string and data must be an object' });
  }

  const now = new Date().toISOString();
  const project = {
    id: randomBytes(16).toString('hex'),
    name: name.trim(),
    description,
    data,
    createdAt: now,
    updatedAt: now
  };
  projects.set(project.id, project);
  return res.status(201).json(project);
});

app.put('/api/projects/:id', (req, res) => {
  const existingProject = projects.get(req.params.id);
  if (!existingProject) {
    return res.status(404).json({ error: 'Project not found' });
  }

  const { name, description = '', data = {} } = req.body || {};
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'A non-empty name is required' });
  }
  if (typeof description !== 'string' || typeof data !== 'object' || data === null || Array.isArray(data)) {
    return res.status(400).json({ error: 'description must be a string and data must be an object' });
  }

  const project = {
    id: existingProject.id,
    name: name.trim(),
    description,
    data,
    createdAt: existingProject.createdAt,
    updatedAt: new Date().toISOString()
  };
  projects.set(project.id, project);
  return res.json(project);
});

app.delete('/api/projects/:id', (req, res) => {
  if (!projects.has(req.params.id)) {
    return res.status(404).json({ error: 'Project not found' });
  }
  projects.delete(req.params.id);
  return res.status(204).end();
});

app.use('/api', (req, res) => {
  res.status(404).json({ error: 'API route not found' });
});

app.use((err, req, res, next) => {
  console.error('API request failed:', err);
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must contain valid JSON' });
  }
  return res.status(err.status || 500).json({ error: 'Internal server error' });
});

async function startServer() {
  const mongoUri = (process.env.MONGODB_URI || '').trim();
  const mongoUriIsConfigured = mongoUri
    && !mongoUri.includes('<db_username>')
    && !mongoUri.includes('<db_password>')
    && !mongoUri.includes('<cluster-host>')
    && !mongoUri.includes('<database-name>');

  if (mongoUriIsConfigured) {
    await mongoose.connect(mongoUri);
    useMongoDb = true;
  }
  const port = Number(process.env.PORT) || 5000;
  app.listen(port, () => {
    console.log(`Express API listening at http://localhost:${port}`);
    console.log(useMongoDb ? 'MongoDB connected' : 'MongoDB URI not configured; using in-memory admin records');
  });
}

startServer().catch((error) => {
  console.error('Could not start backend:', error.message);
  process.exitCode = 1;
});
