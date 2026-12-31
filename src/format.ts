/**
 * The host of a URL without a leading `www.`, or `fallback` when the text is
 * not a URL. Written out because React Native's `URL` has no `hostname`.
 */
export function siteNameOf(url: string, fallback: string): string {
  const match = /^[a-z][a-z0-9+.-]*:\/\/(?:[^@/?#]*@)?([^:/?#]+)/i.exec(url);
  return match?.[1] ? match[1].toLowerCase().replace(/^www\./, '') : fallback;
}
