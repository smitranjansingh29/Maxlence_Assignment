import { config } from "../config/env.js";

export async function sendVerificationEmail(email, link) {
  console.log(`📧 [MOCK] Verification to ${email}: ${link}`);
}

export async function sendResetEmail(email, link) {
  console.log(`📧 [MOCK] Reset to ${email}: ${link}`);
}
