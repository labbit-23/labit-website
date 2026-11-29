// Single source of truth for site-wide SEO / structured data.
import { PRODUCTS } from "./components/products";

export const SITE_URL = "https://labit.online";
export const SITE_NAME = "Labit";
export const TAGLINE = "Diagnostic software services provider";
export const DESCRIPTION =
  "Labit is a diagnostic software services provider. Laboratory information system (LIS), front-desk and operations software, a patient app, and analyzer and WhatsApp integrations for diagnostic labs, from order to report.";

export const KEYWORDS = [
  "diagnostic software services provider",
  "laboratory information system",
  "LIS software",
  "diagnostic lab software",
  "pathology lab software",
  "lab management software",
  "analyzer interfacing",
  "HL7 ASTM integration",
  "WhatsApp report delivery",
  "home sample collection software",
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
