import PlatformHome from "../components/PlatformHome";

export const metadata = {
  title: "Labit platform: LIS and software for diagnostic labs",
  description: "Labit platform: laboratory information system (LIS), staff workspace, operations hub, patient app and analyzer and WhatsApp integrations for diagnostic labs, from order to report.",
  alternates: { canonical: "/platform" },
};

export default function Page() {
  return <PlatformHome />;
}
