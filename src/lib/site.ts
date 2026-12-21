// Store identity and contact constants.
// Confirmed brand: "One For All Good" (English mark, Arabic UI).
//
// The contact is configuration, not source: it is supplied at build time through
// VITE_STORE_PHONE / VITE_STORE_WHATSAPP, so no personal number lives in this repository.
// With neither set, the UI hides the call and WhatsApp actions instead of showing a number
// that nobody answers.
const configuredPhone = String(import.meta.env.VITE_STORE_PHONE ?? "").trim();
const configuredWhatsapp = String(import.meta.env.VITE_STORE_WHATSAPP ?? "").trim();
const reachable = configuredWhatsapp || configuredPhone;
export const STORE = {
  name: "One For All Good",
  tagline: "صيدليتك أونلاين - اطلب في دقيقة والدفع عند الاستلام",
  phoneDisplay: configuredPhone,
  whatsappDisplay: reachable,
  whatsappNumber: reachable.replace(/[^0-9]/g, ""),
  contactConfigured: reachable.length > 0,
};
