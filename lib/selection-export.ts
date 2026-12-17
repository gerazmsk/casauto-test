import "server-only";

import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import ExcelJS from "exceljs";
import { emissionStandard } from "@/lib/catalog-filters";
import {
  displayColor,
  formatUsd,
  steeringLabel,
  unitsLabel,
  vehicleTitle,
  visibleMarket,
  type VehicleRecord,
} from "@/lib/vehicles";

const navy = rgb(14 / 255, 28 / 255, 54 / 255);
const ink = rgb(0.12, 0.16, 0.22);

export async function buildSelectionWorkbook(vehicles: VehicleRecord[], signedIn: boolean) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "CAS Auto";
  const sheet = workbook.addWorksheet("Specifications");
  sheet.columns = [
    { header: "Catalog ID", key: "id", width: 14 },
    { header: "Year", key: "year", width: 10 },
    { header: "Make", key: "make", width: 16 },
    { header: "Model", key: "model", width: 22 },
    { header: "Trim", key: "trim", width: 28 },
    { header: "Body type", key: "body", width: 16 },
    { header: "Cab type", key: "cab", width: 14 },
    { header: "Engine", key: "engine", width: 16 },
    { header: "Cylinders", key: "cylinders", width: 12 },
    { header: "Fuel", key: "fuel", width: 12 },
    { header: "Transmission", key: "transmission", width: 16 },
    { header: "Drivetrain", key: "drivetrain", width: 14 },
    { header: "Steering", key: "steering", width: 18 },
    { header: "Emission standard", key: "emissions", width: 22 },
    { header: "Exterior color", key: "exterior", width: 22 },
    { header: "Interior color", key: "interior", width: 22 },
    { header: "Spec market", key: "market", width: 16 },
    { header: "Location", key: "location", width: 12 },
    { header: "Units available", key: "units", width: 24 },
    { header: "Price", key: "price", width: 18 },
  ];
  for (const vehicle of vehicles) {
    sheet.addRow({
      id: vehicle.id,
      year: vehicle.year,
      make: vehicle.make,
      model: vehicle.model,
      trim: vehicle.trim,
      body: vehicle.body,
      cab: vehicle.cab,
      engine: vehicle.engine,
      cylinders: vehicle.cylinders,
      fuel: vehicle.fuel,
      transmission: vehicle.transmission,
      drivetrain: vehicle.drivetrain,
      steering: steeringLabel(vehicle.steering),
      emissions: emissionStandard(vehicle.emissions),
      exterior: displayColor(vehicle.exteriorColor),
      interior: displayColor(vehicle.interiorColor),
      market: visibleMarket(vehicle.specMarket) ? vehicle.specMarket : "",
      location: "Miami",
      units: unitsLabel(vehicle.unitsAvailable),
      price: priceLabel(vehicle, signedIn),
    });
  }
  sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0E1C36" } };
  sheet.views = [{ state: "frozen", ySplit: 1 }];

  const equipment = workbook.addWorksheet("Equipment");
  equipment.columns = [
    { header: "Catalog ID", key: "id", width: 14 },
    { header: "Vehicle", key: "vehicle", width: 36 },
    { header: "Item", key: "item", width: 80 },
  ];
  for (const vehicle of vehicles) {
    for (const item of vehicle.equipment) {
      equipment.addRow({ id: vehicle.id, vehicle: vehicleTitle(vehicle), item });
    }
  }
  equipment.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  equipment.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0E1C36" } };

  return Buffer.from(await workbook.xlsx.writeBuffer());
}

export async function buildSelectionPdf(vehicles: VehicleRecord[], signedIn: boolean) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  let page = pdf.addPage([612, 792]);
  drawBanner(page, bold, font);
  let y = 680;

  for (const vehicle of vehicles) {
    const lines = [
      [vehicle.trim, vehicle.body, vehicle.cab].filter(Boolean).join(" · "),
      [vehicle.engine, vehicle.cylinders ? `${vehicle.cylinders} cyl.` : "", vehicle.fuel].filter(Boolean).join(" · "),
      [vehicle.transmission, vehicle.drivetrain, steeringLabel(vehicle.steering)].filter(Boolean).join(" · "),
      displayColor(vehicle.exteriorColor) ? `Exterior: ${displayColor(vehicle.exteriorColor)}` : "",
      displayColor(vehicle.interiorColor) ? `Interior: ${displayColor(vehicle.interiorColor)}` : "",
      emissionStandard(vehicle.emissions) ? `Emissions: ${emissionStandard(vehicle.emissions)}` : "",
      visibleMarket(vehicle.specMarket) ? `Spec market: ${vehicle.specMarket}` : "",
      "Location: Miami",
      unitsLabel(vehicle.unitsAvailable),
      `Catalog ID ${vehicle.id}`,
      priceLabel(vehicle, signedIn),
    ].filter(Boolean);
    const height = 22 + lines.length * 13 + 14;
    if (y - height < 48) {
      page = pdf.addPage([612, 792]);
      drawBanner(page, bold, font);
      y = 680;
    }
    page.drawText(pdfText(vehicleTitle(vehicle)), { x: 48, y, size: 13, font: bold, color: navy });
    y -= 18;
    for (const line of lines) {
      page.drawText(pdfText(line), { x: 48, y, size: 10, font, color: ink });
      y -= 13;
    }
    y -= 12;
  }

  return pdf.save();
}

function priceLabel(vehicle: VehicleRecord, signedIn: boolean) {
  if (signedIn && vehicle.priceUsd != null) return formatUsd(vehicle.priceUsd);
  return vehicle.priceUsd == null ? "Price on request" : "Sign in to view price";
}

function drawBanner(
  page: ReturnType<PDFDocument["addPage"]>,
  bold: Awaited<ReturnType<PDFDocument["embedFont"]>>,
  font: Awaited<ReturnType<PDFDocument["embedFont"]>>,
) {
  page.drawRectangle({ x: 0, y: 744, width: 612, height: 48, color: navy });
  page.drawText("CAS AUTO", { x: 48, y: 762, size: 16, font: bold, color: rgb(1, 1, 1) });
  page.drawText("Selected specifications · Miami", { x: 150, y: 764, size: 11, font, color: rgb(1, 1, 1) });
}

function pdfText(value: string) {
  return value.replace(/[^\x20-\x7E]/g, " ").replace(/\s+/g, " ").trim().slice(0, 110);
}
