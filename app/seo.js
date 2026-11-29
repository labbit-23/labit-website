// Single source of truth for site-wide SEO / structured data.
import { PRODUCTS } from "./components/products";
import { CALL_TEL } from "./siteConfig";

export const SITE_URL = "https://labit.online";
export const SITE_NAME = "Labit";
export const TAGLINE = "Diagnostic logistics and software services provider";
export const DESCRIPTION =
  "Labit is a technology company providing diagnostic logistics and software services: home sample collection and digital reports for patients through Labit Diagnostics, and laboratory information system (LIS), operations software, a patient app and integrations for labs.";

export const KEYWORDS = [
  "diagnostic software services provider",
  "diagnostic logistics",
  "home sample collection",
  "online lab tests",
  "Labit Diagnostics",
  "laboratory information system",
  "LIS software",
  "diagnostic lab software",
  "pathology lab software",
  "lab management software",
  "analyzer interfacing",
  "HL7 ASTM integration",
  "WhatsApp report delivery",
  "home collection software",
  "patient report app",
  "Labit Core",
  "Labit Desk",
  "Labit Hub",
  "Labit App",
];

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: SITE_URL,
        logo: `${SITE_URL}/logo.png`,
        description: DESCRIPTION,
        slogan: TAGLINE,
        email: "hello@labit.online",
        telephone: CALL_TEL,
        knowsAbout: KEYWORDS,
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: SITE_NAME,
        description: DESCRIPTION,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en",
      },
      ...PRODUCTS.map((p) => ({
        "@type": "SoftwareApplication",
        "@id": `${SITE_URL}/products/${p.slug}#software`,
        name: p.name,
        url: `${SITE_URL}/products/${p.slug}`,
        description: p.blurb,
        applicationCategory: "HealthApplication",
        operatingSystem: "Web",
        featureList: p.points,
        provider: { "@id": `${SITE_URL}/#organization` },
      })),
    ],
  };
}
