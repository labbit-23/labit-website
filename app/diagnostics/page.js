import DiagnosticsHome from "../components/DiagnosticsHome";

export const metadata = {
  title: "Labit Diagnostics: online lab tests, launching soon",
  description: "Labit Diagnostics: book lab tests online, home sample collection and digital reports. Samples are processed at SDRC. Launching soon.",
  alternates: { canonical: "/diagnostics" },
};

export default function Page() {
  return <DiagnosticsHome />;
}
