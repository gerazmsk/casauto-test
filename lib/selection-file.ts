import type { IndexedVehicle } from "@/lib/catalog-filters";
import { displayColor, formatUsd, steeringLabel, unitsLabel, visibleMarket } from "@/lib/vehicles";

const columns = [
  "Year",
  "Make",
  "Model",
  "Trim",
  "Body type",
  "Cab type",
  "Engine",
  "Fuel",
  "Transmission",
  "Drivetrain",
  "Steering",
  "Exterior color",
  "Interior color",
  "Spec market",
  "Emission standard",
  "Location",
  "Units available",
  "Catalog ID",
  "Price",
] as const;

export function selectionCsv(vehicles: IndexedVehicle[]) {
  const lines = [columns.join(",")];
  for (const vehicle of vehicles) {
    const price = vehicle.priceUsd == null ? (vehicle.hasPrice ? "" : "Price on request") : formatUsd(vehicle.priceUsd);
    lines.push(
      [
        vehicle.year,
        vehicle.make,
        vehicle.model,
        vehicle.trim,
        vehicle.body,
        vehicle.cab,
        vehicle.engine,
        vehicle.fuel,
        vehicle.transmission,
        vehicle.drivetrain,
        steeringLabel(vehicle.steering),
        displayColor(vehicle.exteriorColor),
        displayColor(vehicle.interiorColor),
        visibleMarket(vehicle.specMarket) ? vehicle.specMarket : "",
        vehicle.emissionLabel,
        "Miami",
        unitsLabel(vehicle.unitsAvailable),
        vehicle.id,
        price,
      ]
        .map(cell)
        .join(","),
    );
  }
  return `\uFEFF${lines.join("\r\n")}`;
}

export function downloadSelection(vehicles: IndexedVehicle[]) {
  const file = new Blob([selectionCsv(vehicles)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "cas-auto-selected-vehicles.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function cell(value: string | number) {
  const text = String(value ?? "");
  if (/[",\r\n]/.test(text) || /^[=+\-@]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}
