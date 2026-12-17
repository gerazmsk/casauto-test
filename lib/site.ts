export const site = {
  name: "CAS Auto",
  city: "Miami",
  region: "Florida",
  phoneDisplay: "+1 (305) 555-0198",
  phoneTel: "+13055550198",
  whatsappE164: (process.env.NEXT_PUBLIC_WHATSAPP_E164 || "13055550198").replace(/\D/g, ""),
  email: "sales@casauto.example",
} as const;

export const generalInquiryMessage =
  "Hi, I'm interested in a vehicle from your Miami inventory.";

export function whatsAppHref(message: string) {
  return `https://wa.me/${site.whatsappE164}?text=${encodeURIComponent(message)}`;
}
