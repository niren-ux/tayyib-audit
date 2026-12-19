export const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp"] as const;
export const MAX_FILE_BYTES = 5 * 1024 * 1024;

export type FileValidation = { ok: true } | { ok: false; error: string };

export function validateFile(file: { type: string; size: number }): FileValidation {
  if (!(ALLOWED_TYPES as readonly string[]).includes(file.type)) {
    return { ok: false, error: "Unsupported file type. Please upload a PNG, JPEG, or WebP image." };
  }
  if (!(file.size <= MAX_FILE_BYTES)) {
    return { ok: false, error: "File is too large. The maximum size is 5 MB." };
  }
  return { ok: true };
}
