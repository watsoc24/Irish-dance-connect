import { describe, expect, it } from "vitest";
import { GUIDES, getGuide } from "@/lib/guides";

// The guides are public, evergreen copy. These tests keep the set
// well-formed and enforce the house style rule: no em dashes in
// public-facing copy.
describe("guides", () => {
  it("has unique slugs that resolve", () => {
    const slugs = GUIDES.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(getGuide(slug)?.slug).toBe(slug);
    expect(getGuide("no-such-guide")).toBeUndefined();
    expect(getGuide(undefined)).toBeUndefined();
  });

  it("every guide is complete: intro, sections, related links", () => {
    for (const guide of GUIDES) {
      expect(guide.title.length).toBeGreaterThan(10);
      expect(guide.description.length).toBeGreaterThan(40);
      expect(guide.intro.length).toBeGreaterThan(0);
      expect(guide.sections.length).toBeGreaterThan(2);
      expect(guide.related.length).toBeGreaterThan(0);
      for (const link of guide.related) expect(link.href.startsWith("/")).toBe(true);
    }
  });

  it("contains no em dashes anywhere in the copy", () => {
    const texts: string[] = [];
    for (const guide of GUIDES) {
      texts.push(guide.title, guide.description, ...guide.intro);
      for (const section of guide.sections) {
        texts.push(section.heading, ...(section.paragraphs ?? []), ...(section.bullets ?? []));
      }
    }
    for (const text of texts) expect(text).not.toContain("—");
  });
});
