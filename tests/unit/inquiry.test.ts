import { describe, expect, it } from "vitest";
import { inquirySchema } from "@/lib/validation";

const valid = {
  senderName: "Mary Murphy",
  senderEmail: "mary@example.com",
  message: "Do you take beginners aged six?",
};

describe("inquirySchema (Email this school form)", () => {
  it("accepts a complete inquiry and trims whitespace", () => {
    const parsed = inquirySchema.parse({ ...valid, senderName: "  Mary Murphy  " });
    expect(parsed.senderName).toBe("Mary Murphy");
    expect(parsed.senderEmail).toBe("mary@example.com");
  });

  it("rejects a one-letter name and a too-short message (DB check bounds)", () => {
    expect(inquirySchema.safeParse({ ...valid, senderName: "M" }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...valid, message: "Hello?" }).success).toBe(false);
  });

  it("rejects a malformed email address", () => {
    expect(inquirySchema.safeParse({ ...valid, senderEmail: "not-an-email" }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...valid, senderEmail: "" }).success).toBe(false);
  });

  it("rejects a message over the 2000 character bound", () => {
    expect(inquirySchema.safeParse({ ...valid, message: "x".repeat(2001) }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...valid, message: "x".repeat(2000) }).success).toBe(true);
  });
});
