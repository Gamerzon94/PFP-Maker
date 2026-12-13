import { describe, expect, it } from "vitest";
import {
  MAX_FILE_SIZE_BYTES,
  validateImageFile,
} from "@/utils/fileValidation";

describe("validateImageFile", () => {
  it("accepts safe raster image formats within size limit", () => {
    for (const type of [
      "image/png",
      "image/jpeg",
      "image/webp",
      "image/gif",
      "image/avif",
    ]) {
      expect(validateImageFile({ type, size: 1024 })).toEqual({ ok: true });
    }
  });

  it("rejects SVG and non-image MIME types", () => {
    expect(validateImageFile({ type: "image/svg+xml", size: 512 })).toEqual({
      ok: false,
      reason: "invalid_type",
    });
    expect(validateImageFile({ type: "text/html", size: 512 })).toEqual({
      ok: false,
      reason: "invalid_type",
    });
    expect(validateImageFile({ type: "", size: 512 })).toEqual({
      ok: false,
      reason: "invalid_type",
    });
  });

  it("rejects files exceeding MAX_FILE_SIZE_BYTES", () => {
    expect(
      validateImageFile({ type: "image/png", size: MAX_FILE_SIZE_BYTES + 1 })
    ).toEqual({
      ok: false,
      reason: "too_large",
    });
  });
});
