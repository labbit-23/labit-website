// Single source of truth for site-wide SEO / structured data.
import { PRODUCTS } from "./components/products";
import { CALL_TEL } from "./siteConfig";

import { SITE_URL } from "./siteUrl.js";
export { SITE_URL };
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

// Homepage only (the Organization lives in the layout graph; referenced by @id, not duplicated).
export function diagnosticsServiceJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${SITE_URL}/#diagnostics-service`,
    name: "Labit Diagnostics: home sample collection and lab tests",
    serviceType: "Home sample collection and diagnostic laboratory tests",
    description:
      "Labit Diagnostics lets patients book lab tests with home sample collection and receive digital reports on WhatsApp and the Labit App. Samples are tested at SDRC Diagnostics, the partner lab.",
    url: SITE_URL,
    provider: { "@id": `${SITE_URL}/#organization` },
    isRelatedTo: { "@type": "MedicalOrganization", name: "SDRC Diagnostics", url: "https://sdrc.in", description: "Partner lab that tests Labit Diagnostics samples." },
  };
}

export { itemListJsonLd, breadcrumbJsonLd } from "./lib/jsonld.js";
