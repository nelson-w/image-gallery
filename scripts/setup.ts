import { readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { createInterface } from "node:readline/promises";
import { createPasswordHash } from "../lib/password";
import { authenticate } from "../lib/access";
import settings from "../data/settings.json";

const path = new URL("../data/settings.json", import.meta.url);
const generate = process.argv.includes("--generate");
const accountFlag = process.argv.indexOf("--account");
let accountId = accountFlag === -1 ? undefined : process.argv[accountFlag + 1];
let password: string;
const prompt = generate ? null : createInterface({ input: process.stdin, output: process.stdout });
try {
  if (!accountId) {
    if (settings.access.accounts.length === 1) {
      accountId = settings.access.accounts[0].id;
    } else if (prompt) {
      console.log(settings.access.accounts.map(account => `${account.id}: ${account.label}`).join("\n"));
      accountId = (await prompt.question("Account ID to update: ")).trim();
    } else {
      throw new Error("Choose a profile with --account <id> when generating a password.");
    }
  }
  if (!settings.access.accounts.some(account => account.id === accountId)) {
    throw new Error(`Unknown account ID. Choose one of: ${settings.access.accounts.map(account => account.id).join(", ")}.`);
  }
  if (generate) password = randomBytes(18).toString("base64url");
  else if (prompt) password = await prompt.question("New gallery password (visible as you type): ");
  else throw new Error("The password prompt is unavailable.");
} finally {
  prompt?.close();
}

if (password.length < 12) console.warn("A stronger password is recommended. This static gate is not secure access control.");
const otherAccounts = settings.access.accounts.filter(account => account.id !== accountId);
if (otherAccounts.length && await authenticate(password, otherAccounts)) {
  throw new Error("That password is already used by another profile. Choose a unique password for this account.");
}
const passwordHash = await createPasswordHash(password);
const current: typeof settings = JSON.parse(readFileSync(path, "utf8"));
const account = current.access.accounts.find(account => account.id === accountId);
if (!account) throw new Error("The selected account was removed while changing its password. Please try again.");
account.passwordHash = passwordHash;
writeFileSync(path, `${JSON.stringify(current, null, 2)}\n`);
console.log(`Updated the password hash for ${account.id} in data/settings.json. Rebuild and redeploy to publish the change.`);
if (generate) console.log(`Generated password: ${password}`);
