import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    bookingSummary: { total: 18, booked: 11, in_progress: 2, unprocessed: 3, rejected: 1, closed: 1 },
    metrics: [
      { label: "Total Bookings", value: "1,248", trend: "+8.3%" },
      { label: "Pending Reports", value: "37", trend: "-12.1%" },
      { label: "Collection SLA", value: "96.4%", trend: "+2.0 pts" },
      { label: "Revenue Today", value: "₹2.14L", trend: "+6.8%" },
    ],
    visits: [
      { id: "v1", patient: "Rohit Mehta", phone: "9845012345", area: "JP Nagar 3rd Phase", tests: "CBC, LFT, HbA1c", date: "2026-05-24", slot: "Morning 7–9 AM", status: "sample_collected", executive: "Arjun S" },
      { id: "v2", patient: "Nisha Kumar", phone: "9741098765", area: "BTM Layout 2nd Stage", tests: "Thyroid Panel, Vit D", date: "2026-05-24", slot: "Morning 7–9 AM", status: "booked", executive: "Arjun S" },
      { id: "v3", patient: "Preeti Rao", phone: "9900445566", area: "Banashankari", tests: "Lipid Panel, KFT", date: "2026-05-24", slot: "Morning 9–11 AM", status: "booked", executive: "Arjun S" },
      { id: "v4", patient: "Aman Sheikh", phone: "9900887766", area: "Koramangala 5th Block", tests: "Executive Health Profile", date: "2026-05-24", slot: "Morning 9–11 AM", status: "report_dispatched", executive: "Meghna R" },
      { id: "v5", patient: "Farah Patel", phone: "9123456780", area: "HSR Layout Sector 1", tests: "HbA1c, CRP", date: "2026-05-24", slot: "Morning 9–11 AM", status: "confirmed", executive: "Meghna R" },
      { id: "v6", patient: "Vikram Joshi", phone: "9845111222", area: "Whitefield", tests: "Lipid Panel, KFT", date: "2026-05-24", slot: "Afternoon 11–1 PM", status: "booked", executive: "Harish B" },
      { id: "v7", patient: "Priya Nair", phone: "9988776655", area: "Marathahalli", tests: "CBC, Ferritin, TSH", date: "2026-05-24", slot: "Afternoon 11–1 PM", status: "sample_collected", executive: "Harish B" },
    ],
    automations: [
      { name: "WhatsApp booking confirmation", runs: 412, success: "99.2%", lastRun: "2m ago" },
      { name: "Auto report dispatch", runs: 389, success: "97.8%", lastRun: "8m ago" },
      { name: "Escalation to support desk", runs: 36, success: "100%", lastRun: "1h ago" },
      { name: "Cold-chain integrity check", runs: 86, success: "98.5%", lastRun: "15m ago" },
    ],
  });
}
