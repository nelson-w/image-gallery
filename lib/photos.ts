export type Photo = {
  id: string;
  url: string;
  title?: string;
  description?: string;
  date?: string;
  category?: string;
  photoSets: string[];
  width: number;
  height: number;
};

export function resolvePhotoUrl(url: string): string {
  if (/^https:\/\//i.test(url)) return url;
  if (!url || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(url) || url.includes("\\")) {
    throw new Error("Photograph URLs must use HTTPS or a local path relative to the site.");
  }
  return `./${url.replace(/^\.?\//, "")}`;
}

function optionalString(value: Record<string, unknown>, key: string, context: string): string | undefined {
  const field = value[key];
  if (field !== undefined && typeof field !== "string") throw new Error(`${context}: ${key} must be a string.`);
  return field;
}

function dimension(value: unknown, fallback: number, context: string): number {
  if (value === undefined) return fallback;
  if (typeof value !== "number" || !Number.isFinite(value) || value <= 0) {
    throw new Error(`${context}: image dimensions must be positive finite numbers.`);
  }
  return value;
}

function parsePhoto(value: unknown, index: number, setId: string): Photo {
  const context = `Photo ${index + 1} in photoset "${setId}"`;
  if (typeof value !== "object" || value === null || Array.isArray(value) ||
      !("url" in value) || typeof value.url !== "string" || !value.url.trim()) {
    throw new Error(`${context} must be an object with an image URL.`);
  }
  const record: Record<string, unknown> = value;
  const url = resolvePhotoUrl(value.url);
  const id = optionalString(record, "id", context) ?? url;
  if (!id.trim()) throw new Error(`${context}: id cannot be empty.`);
  return {
    id,
    url,
    title: optionalString(record, "title", context),
    description: optionalString(record, "description", context),
    date: optionalString(record, "date", context),
    category: optionalString(record, "category", context),
    photoSets: [setId],
    width: dimension(record.width, 1400, context),
    height: dimension(record.height, 1000, context),
  };
}

export async function loadPhotoSets(setIds: string[], signal?: AbortSignal): Promise<Photo[]> {
  if (!setIds.length || setIds.some(id => !/^[a-zA-Z0-9_-]+$/.test(id))) {
    throw new Error("Choose at least one photoset with a filename-safe ID (letters, numbers, underscores, or hyphens).");
  }
  const sets = await Promise.all([...new Set(setIds)].map(async setId => {
    const response = await fetch(`./photosets/${encodeURIComponent(setId)}.json`, { signal, cache: "no-store" });
    if (!response.ok) throw new Error(`Could not load photoset "${setId}" (HTTP ${response.status}).`);
    let data: unknown;
    try {
      data = await response.json();
    } catch (error) {
      throw new Error(`Photoset "${setId}" is not valid JSON.`, { cause: error });
    }
    if (!Array.isArray(data)) throw new Error(`Photoset "${setId}" must contain a JSON array.`);
    return data.map((value: unknown, index) => parsePhoto(value, index, setId));
  }));
  const merged = new Map<string, Photo>();
  for (const photo of sets.flat()) {
    const existing = merged.get(photo.id);
    if (existing) existing.photoSets = [...new Set([...existing.photoSets, ...photo.photoSets])];
    else merged.set(photo.id, photo);
  }
  return [...merged.values()];
}
