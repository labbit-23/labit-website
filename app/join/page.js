import JoinPage from "../components/JoinPage";

// Always noindex unless NEXT_PUBLIC_JOIN_LIVE=1 (so it can sit on the preview for review).
const LIVE = process.env.NEXT_PUBLIC_JOIN_LIVE === "1";

export const metadata = {
  title: { absolute: "Work with Labit: phlebotomist opportunities" },
  description: "Register your interest to work with Labit as a contract phlebotomist: home sample collection with flexible morning, on-call, evening and weekend work.",
  alternates: { canonical: "/join" },
  robots: LIVE ? { index: true, follow: true } : { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function Page() {
  return <JoinPage />;
}
