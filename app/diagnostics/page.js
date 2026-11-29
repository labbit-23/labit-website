import DiagnosticsHome from "../components/DiagnosticsHome";

export const metadata = {
  title: "Labit Diagnostics: book lab tests with home sample collection",
  description: "Labit Diagnostics: book lab tests online, get home sample collection and receive digital reports on WhatsApp and the Labit App. Tested at SDRC, a NABL-accredited lab.",
  alternates: { canonical: "/diagnostics" },
};

export default function Page() {
  return <DiagnosticsHome />;
}
