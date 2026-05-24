import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    patients: [
      { mrn: "MRN-1042", name: "Susheela Rao",   age: 64, gender: "F", scanTypes: ["osteo", "total_body"], lastScan: "2026-05-22", scanCount: 3 },
      { mrn: "MRN-1039", name: "Arvind Mehta",   age: 58, gender: "M", scanTypes: ["osteo"],               lastScan: "2026-05-21", scanCount: 1 },
      { mrn: "MRN-1035", name: "Kavitha Iyer",   age: 52, gender: "F", scanTypes: ["total_body"],          lastScan: "2026-05-19", scanCount: 2 },
      { mrn: "MRN-1031", name: "Rajan Pillai",   age: 70, gender: "M", scanTypes: ["osteo"],               lastScan: "2026-05-17", scanCount: 2 },
      { mrn: "MRN-1028", name: "Anitha Murthy",  age: 45, gender: "F", scanTypes: ["osteo", "total_body"], lastScan: "2026-05-14", scanCount: 4 },
      { mrn: "MRN-1022", name: "Suresh Babu",    age: 61, gender: "M", scanTypes: ["total_body"],          lastScan: "2026-05-10", scanCount: 1 },
      { mrn: "MRN-1018", name: "Meena Krishnan", age: 67, gender: "F", scanTypes: ["osteo"],               lastScan: "2026-05-08", scanCount: 3 },
    ],
  });
}
