// Creates the default super-admin account in Firebase Auth and Firestore.
// Run once: node scripts/seed-admin.js
// Re-running is safe — it will update the Firestore role document if needed.

import { readFileSync } from "fs";
import { resolve } from "path";

const env = readFileSync(resolve(process.cwd(), ".env.local"), "utf-8");

const get = (key) =>
  env.match(new RegExp(`${key}\\s*=\\s*"?([^"\\r\\n]+)"?`))?.[1]?.trim();

const apiKey = get("VITE_FIREBASE_API_KEY");
const projectId = get("VITE_FIREBASE_PROJECT_ID");

if (!apiKey || !projectId) {
  console.error(
    "Could not read VITE_FIREBASE_API_KEY or VITE_FIREBASE_PROJECT_ID from .env.local",
  );
  process.exit(1);
}

// Optional CLI overrides: node scripts/seed-admin.js <email> <password>
const [, , argEmail, argPassword] = process.argv;
const DEFAULT_EMAIL = argEmail || "admin@admin.com";
const DEFAULT_PASSWORD = argPassword || "church1234!";

const AUTH_BASE = `https://identitytoolkit.googleapis.com/v1/accounts`;
const FS_BASE = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents`;

async function signIn() {
  const res = await fetch(`${AUTH_BASE}:signInWithPassword?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: DEFAULT_EMAIL,
      password: DEFAULT_PASSWORD,
      returnSecureToken: true,
    }),
  });
  return res.json();
}

async function signUp() {
  const res = await fetch(`${AUTH_BASE}:signUp?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: DEFAULT_EMAIL,
      password: DEFAULT_PASSWORD,
      returnSecureToken: true,
    }),
  });
  return res.json();
}

async function writeRoleDoc(uid, idToken) {
  const url = `${FS_BASE}/users/${uid}`;
  const res = await fetch(url, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({
      fields: {
        role: { stringValue: "superAdmin" },
        email: { stringValue: DEFAULT_EMAIL },
        displayName: { stringValue: "Super Admin" },
      },
    }),
  });
  return res.json();
}

// ── main ──────────────────────────────────────────────────────────────────────

let uid, idToken;

// Try to create the account first
const signUpData = await signUp();

if (signUpData.error) {
  if (signUpData.error.message !== "EMAIL_EXISTS") {
    console.error("✗ Sign-up error:", signUpData.error.message);
    process.exit(1);
  }
  // Account already exists — sign in to get UID + token
  const signInData = await signIn();
  if (signInData.error) {
    console.error("✗ Sign-in error:", signInData.error.message);
    process.exit(1);
  }
  uid = signInData.localId;
  idToken = signInData.idToken;
  console.log(
    "✓ Admin account already exists — signing in to update role document.",
  );
} else {
  uid = signUpData.localId;
  idToken = signUpData.idToken;
  console.log("✓ Admin account created successfully.");
}

// Write (or overwrite) the Firestore role document
const docData = await writeRoleDoc(uid, idToken);
if (docData.error) {
  console.error(
    "✗ Failed to write Firestore role document:",
    docData.error.message,
  );
  console.error(
    "  Make sure your Firestore rules allow the admin to write to users/{uid}.",
  );
  process.exit(1);
}

console.log(
  "✓ Firestore role document set  →  users/" + uid + "  (role: superAdmin)",
);
console.log("");
console.log("  ID       : admin");
console.log("  Password : " + DEFAULT_PASSWORD);
console.log("");
console.log("Please change the password after your first login.");
