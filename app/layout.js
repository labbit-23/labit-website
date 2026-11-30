import "./globals.css";
import ChakraProviderClient from "./ChakraProviderClient";
import AnalyticsProvider from "./components/AnalyticsProvider";
import { DESCRIPTION, KEYWORDS, SITE_NAME, SITE_URL, TAGLINE, organizationJsonLd } from "./seo";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | ${TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  keywords: KEYWORDS,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: `${SITE_NAME} | ${TAGLINE}`,
    description: DESCRIPTION,
    images: [{ url: "/labit-network-desktop.jpg", alt: "Labit information network connecting machines, messaging and operations" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} | ${TAGLINE}`,
    description: DESCRIPTION,
    images: ["/labit-network-desktop.jpg"],
  },
  icons: { icon: "/logo.png" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd()) }}
        />
        <AnalyticsProvider />
        <ChakraProviderClient>{children}</ChakraProviderClient>
      </body>
    </html>
  );
}
