import PartnerHome from "../components/PartnerHome";
import { leadsReady } from "../lib/readiness";


export const metadata = {
  title: "Partner with us: Labit centres and lab software",
  description: "Partner with Labit: open a Labit-branded diagnostic centre, or run your own lab on Labit software solutions (LIS, front desk, operations hub, patient app, DEXA reporting and integrations).",
  alternates: { canonical: "/partner" },
};

export default function Page() {
  return <PartnerHome leadsReady={leadsReady()} />;
}
