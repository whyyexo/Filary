import { appendFile, mkdir } from "node:fs/promises";
import path from "node:path";

/** Keep the address of someone joining the beta. Never store the code or password. */
export async function rememberBetaEmail(email: string): Promise<void> {
  const file = process.env.BETA_EMAILS_FILE?.trim() || path.join(process.cwd(), ".data", "beta-emails.jsonl");
  await mkdir(path.dirname(file), { recursive: true });
  const line = JSON.stringify({ email: email.trim().toLowerCase(), at: new Date().toISOString() }) + "\n";
  await appendFile(file, line);
}
