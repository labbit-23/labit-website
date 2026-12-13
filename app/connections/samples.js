export const samples = [
  {
    id: "analysers",
    title: "Lab analysers",
    input: "Test results from analysers using HL7 or ASTM.",
    output: "Results matched to the lab order for staff review.",
    caption: "Lab result preview",
  },
  {
    id: "dicom",
    title: "DICOM imaging",
    input: "An imaging study in DICOM format.",
    output: "A study linked to its order for review.",
    caption: "Imaging study preview",
  },
  {
    id: "ecg",
    title: "ECG",
    input: "A recorded ECG trace.",
    output: "An ECG report attached to the order.",
    caption: "ECG report preview",
  },
  {
    id: "dexa",
    title: "BMD / DEXA reports",
    input: "Scan output from a GE Lunar DPX.",
    output: "A formatted bone density or body composition report.",
    caption: "DEXA body composition report",
  },
  {
    id: "whatsapp",
    title: "WhatsApp report delivery",
    input: "A released report ready for delivery.",
    output: "A WhatsApp message with a link to the report.",
    caption: "Report delivery message",
  },
  {
    id: "app",
    title: "Labit patient app",
    input: "Reports released by the lab.",
    output: "Reports patients can find in their account.",
    caption: "Patient report list",
  },
];

export const workspaceSamples = [
  { id: "desk-registration", caption: "Desk registration" },
  { id: "desk-worklist", caption: "Desk worklist" },
  { id: "desk-consultant", caption: "Desk consultant view" },
  { id: "desk-dashboard", caption: "Desk operations dashboard" },
  { id: "hub", caption: "Hub pickup coordination" },
];
