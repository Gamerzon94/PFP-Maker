export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/avif",
] as const;

export const ALLOWED_IMAGE_ACCEPT = ALLOWED_IMAGE_MIME_TYPES.join(",");

export const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

export type FileValidationResult =
  | { ok: true }
  | { ok: false; reason: "invalid_type" | "too_large" };

const ALLOWED_SET = new Set<string>(ALLOWED_IMAGE_MIME_TYPES);

export function validateImageFile(
  file: Pick<File, "type" | "size">
): FileValidationResult {
  if (!ALLOWED_SET.has(file.type)) {
    return { ok: false, reason: "invalid_type" };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { ok: false, reason: "too_large" };
  }

  return { ok: true };
}
