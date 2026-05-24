import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    metrics: [
      { label: "Field Execs Active", value: "7", trend: "+1" },
      { label: "Visits Today", value: "43", trend: "+5" },
      { label: "Completed", value: "28", trend: "65%" },
      { label: "Avg Visit Time", value: "24m", trend: "-3m" },
    ],
    execGroups: [
      {
        executive: "Arjun S",
        visits: [
          { id: "v1", code: "V-2241", patient: "Rohit Mehta",  phone: "9845012345", area: "JP Nagar 3rd Phase",    slot: "7–9 AM",     status: "sample_collected" },
          { id: "v2", code: "V-2242", patient: "Nisha Kumar",   phone: "9741098765", area: "BTM Layout 2nd Stage", slot: "7–9 AM",     status: "booked" },
          { id: "v3", code: "V-2243", patient: "Preeti Rao",    phone: "9900445566", area: "Banashankari",          slot: "9–11 AM",    status: "booked" },
        ],
      },
      {
        executive: "Meghna R",
        visits: [
          { id: "v4", code: "V-2244", patient: "Aman Sheikh",   phone: "9900887766", area: "Koramangala 5th Block", slot: "9–11 AM",   status: "report_dispatched" },
          { id: "v5", code: "V-2245", patient: "Farah Patel",   phone: "9123456780", area: "HSR Layout Sector 1",   slot: "9–11 AM",   status: "confirmed" },
        ],
      },
      {
        executive: "Harish B",
        visits: [
          { id: "v6", code: "V-2246", patient: "Vikram Joshi",  phone: "9845111222", area: "Whitefield",            slot: "11 AM–1 PM", status: "booked" },
          { id: "v7", code: "V-2247", patient: "Priya Nair",    phone: "9988776655", area: "Marathahalli",           slot: "11 AM–1 PM", status: "sample_collected" },
          { id: "v8", code: "V-2248", patient: "Sunita Verma",  phone: "9876543210", area: "ITPL Road",              slot: "11 AM–1 PM", status: "booked" },
        ],
      },
    ],
    events: [
      { time: "10:04", event: "V-2241 — Sample collected from Rohit Mehta", priority: "normal" },
      { time: "10:12", event: "V-2244 — Report dispatched via WhatsApp", priority: "normal" },
      { time: "10:19", event: "V-2243 — Traffic reroute applied for Banashankari", priority: "normal" },
      { time: "10:27", event: "Cold sample V-2242 nearing hold-time limit", priority: "high" },
    ],
  });
}
