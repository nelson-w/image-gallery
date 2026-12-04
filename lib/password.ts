const ITERATIONS = 600_000;
const HASH_PATTERN = /^pbkdf2-sha256:600000:([a-f0-9]{32}):([a-f0-9]{64})$/;

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from({ length: hex.length / 2 }, (_, index) => Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16));
}

async function derive(password: string, salt: Uint8Array<ArrayBuffer>): Promise<string> {
  if (!globalThis.crypto?.subtle) throw new Error("Password checking requires HTTPS or localhost and Web Crypto support.");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: ITERATIONS, hash: "SHA-256" }, key, 256);
  return toHex(new Uint8Array(bits));
}

export async function createPasswordHash(password: string): Promise<string> {
  if (!password || password.length > 256) throw new Error("Use a password between 1 and 256 characters.");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return `pbkdf2-sha256:${ITERATIONS}:${toHex(salt)}:${await derive(password, salt)}`;
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const match = HASH_PATTERN.exec(hash);
  if (!match) throw new Error("The password hash is invalid. Run npm run setup to replace it.");
  if (password.length > 256) throw new Error("Passwords cannot exceed 256 characters.");
  return await derive(password, fromHex(match[1])) === match[2];
}
