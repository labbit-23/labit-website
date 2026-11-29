import DiagnosticsHome from "./components/DiagnosticsHome";

export const metadata = {
  title: { absolute: "Labit Diagnostics | Book lab tests with home sample collection" },
  description: "Book lab tests online, get home sample collection and receive digital reports on WhatsApp and the Labit App. Tested at SDRC, a NABL-accredited lab.",
  alternates: { canonical: "/" },
};

export default function Page() {
  return <DiagnosticsHome />;
}
