// Creates the default admin account in Firebase Authentication.
// Run once: node scripts/seed-admin.js
// The admin can change the password after first login.

import { readFileSync } from "fs";
import { resolve } from "path";

const env = readFileSync(resolve(process.cwd(), ".env.local"), "utf-8");
const apiKey = env
  .match(/VITE_FIREBASE_API_KEY\s*=\s*"?([^"\r\n]+)"?/)?.[1]
  ?.trim();

if (!apiKey) {
  console.error("Could not read VITE_FIREBASE_API_KEY from .env.local");
  process.exit(1);
}

const DEFAULT_EMAIL = "admin@admin.com";
const DEFAULT_PASSWORD = "ChUrCh9988#$!%";

const res = await fetch(
  `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`,
  {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: DEFAULT_EMAIL,
      password: DEFAULT_PASSWORD,
      returnSecureToken: false,
    }),
  },
);

const data = await res.json();

if (data.error) {
  if (data.error.message === "EMAIL_EXISTS") {
    console.log("✓ Admin account already exists — no changes made.");
    console.log(`  ID       : admin`);
    console.log(`  Password : ${DEFAULT_PASSWORD}`);
  } else {
    console.error("✗ Error:", data.error.message);
    process.exit(1);
  }
} else {
  console.log("✓ Admin account created successfully.");
  console.log(`  ID       : admin`);
  console.log(`  Password : ${DEFAULT_PASSWORD}`);
  console.log("");
  console.log("Please change the password after your first login.");
}
