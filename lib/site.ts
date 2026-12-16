export const site = {
  name: "CAS Auto",
  city: "Miami",
  region: "Florida",
  phoneDisplay: "+1 (305) 555-0198",
  phoneTel: "+13055550198",
  whatsappE164: "13055550198",
  email: "sales@casauto.example",
} as const;

export const generalInquiryMessage =
  "Hi, I'm interested in a vehicle from your Miami inventory.";

export function whatsAppHref(message: string) {
  return `https://wa.me/${site.whatsappE164}?text=${encodeURIComponent(message)}`;
}
