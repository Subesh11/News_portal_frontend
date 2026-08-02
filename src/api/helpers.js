// The API's JSON casing is inconsistent across endpoints (camelCase in some
// places, PascalCase in others, since DTOs are serialized both by ASP.NET's
// default camelCase policy and, in a few spots, as raw entities). This helper
// does a case-insensitive property lookup so components don't have to guess.
export function pick(obj, ...names) {
  if (!obj || typeof obj !== "object") return undefined;
  for (const name of names) {
    for (const key of Object.keys(obj)) {
      if (key.toLowerCase() === name.toLowerCase()) return obj[key];
    }
  }
  return undefined;
}

export function str(obj, name, fallback = "") {
  const v = pick(obj, name);
  if (v === undefined || v === null) return fallback;
  return String(v);
}

// Some endpoints return a bare array, others wrap it as {items: [...]}.
export function asArray(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.items)) return data.items;
  if (data && Array.isArray(data.Items)) return data.Items;
  return [];
}

export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Turn a raw base64 blob (or an already-usable data:/http URL) from the API
// into something an <img> or CSS background-image can use directly.
export function imgSrc(base64) {
  if (!base64) return "";
  return base64.startsWith("data:") || base64.startsWith("http") ? base64 : `data:image/jpeg;base64,${base64}`;
}
