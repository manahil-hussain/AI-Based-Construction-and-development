const mongoose = require('mongoose');
const { promisify } = require('util');
const { randomBytes, scrypt: scryptCallback } = require('crypto');
const { User } = require('../server/models');

const scrypt = promisify(scryptCallback);

async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `${salt.toString('hex')}:${key.toString('hex')}`;
}

async function createAdmin() {
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;
  if (!process.env.MONGODB_URI || !email || !password) {
    throw new Error('Set MONGODB_URI, ADMIN_EMAIL, and ADMIN_PASSWORD in your local .env file.');
  }
  if (password.length < 12 || password.length > 128) {
    throw new Error('ADMIN_PASSWORD must be between 12 and 128 characters.');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const normalizedEmail = email.trim().toLowerCase();
  const passwordHash = await hashPassword(password);
  await User.updateOne(
    { email: normalizedEmail },
    { $set: { role: 'admin', passwordHash }, $setOnInsert: { email: normalizedEmail } },
    { upsert: true, runValidators: true }
  );
  console.log(`Admin account configured for ${normalizedEmail}`);
}

createAdmin()
  .catch((error) => {
    console.error('Could not configure admin account:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
  });
