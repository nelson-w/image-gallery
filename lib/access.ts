import settings from "../data/settings.json";
import { verifyPassword } from "./password";
import type { Photo } from "./photos";

export type AccessAccount = {
  id: string;
  label: string;
  passwordHash: string;
  photoSets: string[];
};

export const accounts: AccessAccount[] = settings.access.accounts;

function validateAccounts(configured: AccessAccount[]) {
  if (!configured.length) throw new Error("Configure at least one access account.");
  const ids = new Set<string>();
  for (const account of configured) {
    if (!account.id.trim() || ids.has(account.id) || !account.label.trim() ||
        !account.photoSets.length || account.photoSets.some(set => !set.trim())) {
      throw new Error("Access accounts need unique nonempty IDs, a label, and at least one named photoset.");
    }
    ids.add(account.id);
  }
}

export async function authenticate(password: string, configured = accounts): Promise<AccessAccount | null> {
  validateAccounts(configured);
  const matches = await Promise.all(configured.map(async account =>
    await verifyPassword(password, account.passwordHash) ? account : null,
  ));
  const matched = matches.filter((account): account is AccessAccount => account !== null);
  if (matched.length > 1) throw new Error("Multiple accounts match this password. Give each account a unique password.");
  return matched[0] ?? null;
}

export function createAccessMarker(account: AccessAccount): string {
  return JSON.stringify({ accountId: account.id, passwordHash: account.passwordHash });
}

export function restoreAccess(marker: string | null, configured = accounts): AccessAccount | null {
  validateAccounts(configured);
  return configured.find(account => createAccessMarker(account) === marker) ?? null;
}

export function selectPhotos(photos: Photo[], account: AccessAccount): Photo[] {
  const allowed = new Set(account.photoSets);
  return photos.filter(photo => photo.photoSets.some(set => allowed.has(set)));
}
