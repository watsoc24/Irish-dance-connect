import { SITE_URL } from "@/lib/site";

// The "Listed on Irish Dance Connect" badge: a small image a school
// puts on its own website, linking back to its directory profile. It is
// part of claiming a listing: claim the school, verify, then take the
// badge. The badge image is a static asset (public/badge.svg); the
// snippet below is generated per school from its slug.

export const BADGE_IMAGE_PATH = "/badge.svg";
export const BADGE_WIDTH = 248;
export const BADGE_HEIGHT = 56;

export function badgeImageUrl(): string {
  return `${SITE_URL}${BADGE_IMAGE_PATH}`;
}

export function schoolProfileUrl(slug: string): string {
  return `${SITE_URL}/schools/${slug}`;
}

/** HTML snippet a school pastes into its own website to show the badge. */
export function badgeSnippet(slug: string, schoolName: string): string {
  return `<a href="${schoolProfileUrl(slug)}" target="_blank" rel="noopener"><img src="${badgeImageUrl()}" alt="${schoolName} is listed on Irish Dance Connect" width="${BADGE_WIDTH}" height="${BADGE_HEIGHT}"></a>`;
}

/** Plain text link alternative, for schools that cannot add images. */
export function badgeTextLink(slug: string, schoolName: string): string {
  return `<a href="${schoolProfileUrl(slug)}" target="_blank" rel="noopener">${schoolName} on Irish Dance Connect</a>`;
}
