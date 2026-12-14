import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dbPath = path.join(rootDir, '.local-dev-db.json');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

async function main() {
  const args = process.argv.slice(2);
  let email = '';
  let password = '';
  let fullName = 'VVIT Council Owner';

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--email' && args[i + 1]) email = args[++i];
    if (args[i] === '--password' && args[i + 1]) password = args[++i];
    if (args[i] === '--name' && args[i + 1]) fullName = args[++i];
  }

  if (!email || !password) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    if (!email) email = await rl.question('Admin Email: ');
    if (!password) password = await rl.question('Admin Password (min 8 chars): ');
    const enteredName = await rl.question('Full Name [VVIT Council Owner]: ');
    if (enteredName.trim()) fullName = enteredName.trim();
    rl.close();
  }

  email = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
    console.error('Error: Provide a valid email and a password of at least 8 characters.');
    process.exit(1);
  }

  if (!fs.existsSync(dbPath)) {
    console.error('Local DB not initialized yet. Run `npm run dev` once (or hit localhost:5173) first, then re-run this script.');
    process.exit(1);
  }

  const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
  const existing = db.admin_users.find((a) => a.email === email);
  if (existing) {
    existing.password_hash = hashPassword(password);
    existing.full_name = fullName;
    existing.is_active = true;
    existing.role = 'owner';
    console.log(`Updated local owner admin: ${email}`);
  } else {
    db.admin_users.push({
      id: crypto.randomUUID(),
      email,
      full_name: fullName,
      role: db.admin_users.length === 0 ? 'owner' : 'admin',
      password_hash: hashPassword(password),
      is_active: true,
      created_at: new Date().toISOString(),
    });
    console.log(`Created local admin account: ${email}`);
  }

  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf-8');
}

main();
