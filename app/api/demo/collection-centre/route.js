import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    metrics: [
      { label: "Pickups Today", value: "86", trend: "+11%" },
      { label: "On-time Handover", value: "98.7%", trend: "+1.9 pts" },
      { label: "Pending Requests", value: "9", trend: "-3" },
      { label: "Avg Processing Time", value: "14m", trend: "-2m" },
    ],
    pickups: [
      { date: "24 May", code: "PU-3108", centre: "JP Nagar Main",   rider: "Arjun",   samples: 12, status: "In Transit" },
      { date: "24 May", code: "PU-3092", centre: "BTM Layout",      rider: "Sandeep", samples: 8,  status: "Delivered" },
      { date: "24 May", code: "PU-3144", centre: "Whitefield",      rider: "Nikita",  samples: 15, status: "Picked" },
      { date: "24 May", code: "PU-3051", centre: "HSR Layout",      rider: "Prakash", samples: 9,  status: "In Transit" },
      { date: "23 May", code: "PU-3048", centre: "Koramangala",     rider: "Deepa",   samples: 11, status: "Delivered" },
      { date: "23 May", code: "PU-3039", centre: "Indiranagar",     rider: "Vijay",   samples: 7,  status: "Delivered" },
    ],
    notifications: [
      "Cold-chain integrity checks passed for all outbound samples.",
      "Two delayed pickups auto-escalated to logistics control.",
      "Centre PU-3092 requested extra barcode consumables.",
    ],
  });
}
