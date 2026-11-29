import DiagnosticsHome from "./components/DiagnosticsHome";
import { leadsReady } from "./lib/readiness";
import { diagnosticsServiceJsonLd } from "./seo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: { absolute: "Labit Diagnostics | Book lab tests with home sample collection" },
  description: "Book lab tests online, get home sample collection and receive digital reports on WhatsApp and the Labit App. Tested at SDRC, a NABL-accredited lab.",
  alternates: { canonical: "/" },
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(diagnosticsServiceJsonLd()) }} />
      <DiagnosticsHome leadsReady={leadsReady()} />
    </>
  );
}
