// Single place for patient-facing contact points. Swap these when Labit gets its own WhatsApp number.
// (Currently the same public booking page and WhatsApp number as the SDRC site.)
export const BOOKING_URL = process.env.NEXT_PUBLIC_BOOKING_URL || "https://lab.sdrc.in/?quickbook=true";
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919849110001";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi Labit, I'd like to book a test.")}`;

// Functional medicine section on the homepage. Off until the service, doctor and menu are confirmed.
// Switch on with NEXT_PUBLIC_SHOW_FUNCTIONAL_MEDICINE=1 (then redeploy).
export const SHOW_FUNCTIONAL_MEDICINE = process.env.NEXT_PUBLIC_SHOW_FUNCTIONAL_MEDICINE === "1";

// Calls currently reach the SDRC IVR. Change here when Labit gets its own line.
export const CALL_DISPLAY = "080 6545 3111";
export const CALL_TEL = "+918065453111";
