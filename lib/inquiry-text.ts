import { whatsAppHref } from "@/lib/site";
import { displayColor, inquiryName, type PublicVehicle } from "@/lib/vehicles";

export function selectionInquiry(vehicles: PublicVehicle[], destination: string) {
  const lines = vehicles.slice(0, 20).map((vehicle, index) => {
    const color = displayColor(vehicle.exteriorColor);
    const name = color ? `${inquiryName(vehicle)}, ${color}` : inquiryName(vehicle);
    const shipping = destination ? ` (shipping to ${destination})` : "";
    return `${index + 1}. ${name}${shipping}, stock ID ${vehicle.id}`;
  });
  const extra = vehicles.length > 20 ? `\n${vehicles.length - 20} more vehicles are in this selection.` : "";
  return `Hi, I'm interested in the following vehicles:\n${lines.join("\n")}${extra}`;
}

export function selectionWhatsAppHref(vehicles: PublicVehicle[], destination: string) {
  return whatsAppHref(selectionInquiry(vehicles, destination));
}
