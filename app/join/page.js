import JoinPage from "../components/JoinPage";
import { joinReady } from "../lib/readiness";

export const dynamic = "force-dynamic";

export const metadata = {
  title: { absolute: "Work with Labit: phlebotomist opportunities" },
  description: "Register your interest to work with Labit as a contract phlebotomist: home sample collection with flexible morning, on-call, evening and weekend work.",
  alternates: { canonical: "/join" },
};

export default function Page() {
  return <JoinPage joinReady={joinReady()} />;
}
