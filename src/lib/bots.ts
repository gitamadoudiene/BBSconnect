/** User agents treated as robots: crawlers, link previews, headless tools.
 * Shared by the analytics endpoint (ignored) and the proxy (/boutique). */
export const BOT_UA = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|vercel-screenshot/i;

export function isBot(userAgent: string | null | undefined) {
  return !!userAgent && BOT_UA.test(userAgent);
}
