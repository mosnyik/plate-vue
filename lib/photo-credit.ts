import credits from "@/data/photo-credits.json";

interface PhotoCredit {
  photo: string;
  kind: string;
  source: string;
  author?: string;
  license?: string;
}

/** Who to credit for a freely licensed photo. Undefined for photos with no known licence. */
export function photoCredit(photo?: string) {
  const c = (credits as PhotoCredit[]).find((p) => p.photo === photo);
  return c?.author && c.license ? { source: c.source, author: c.author, license: c.license } : undefined;
}
