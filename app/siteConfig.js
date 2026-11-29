// Single place for patient-facing contact points. Swap these when Labit gets its own WhatsApp number.
// (Currently the same public booking page and WhatsApp number as the SDRC site.)
export const BOOKING_URL = process.env.NEXT_PUBLIC_BOOKING_URL || "https://lab.sdrc.in/?quickbook=true";
export const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919849110001";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hi Labit, I'd like to book a test.")}`;
