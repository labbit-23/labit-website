import { SITE_URL } from "./seo";

// Search engines and AI/answer-engine crawlers are explicitly welcome on the marketing pages.
const AI_AND_SEARCH_BOTS = [
  "Googlebot", "Bingbot", "Google-Extended", "Applebot", "Applebot-Extended",
  "GPTBot", "OAI-SearchBot", "ChatGPT-User",
  "ClaudeBot", "Claude-User", "Claude-SearchBot", "anthropic-ai",
  "PerplexityBot", "Perplexity-User", "Meta-ExternalAgent", "Amazonbot", "CCBot", "DuckAssistBot",
];

const disallow = ["/api/", "/cart", "/go", "/demo", "/connections", "/connection-samples/"];

export default function robots() {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      ...AI_AND_SEARCH_BOTS.map((userAgent) => ({ userAgent, allow: "/", disallow })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
