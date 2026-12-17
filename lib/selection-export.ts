import "server-only";

import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib";
import ExcelJS from "exceljs";
import { emissionStandard } from "@/lib/catalog-filters";
import { fetchCatalogJpeg } from "@/lib/documents";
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

export type SelectionPdfLayout = "one" | "two";

export async function buildSelectionPdf(
  vehicles: VehicleRecord[],
  signedIn: boolean,
  layout: SelectionPdfLayout = "one",
) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const photos = await mapPool(vehicles, 4, (vehicle) => loadPhoto(pdf, vehicle));
  const perPage = layout === "two" && vehicles.length > 1 ? 2 : 1;

  let index = 0;
  while (index < vehicles.length) {
    const remaining = vehicles.length - index;
    if (perPage === 2 && remaining >= 2) {
      const page = pdf.addPage([612, 792]);
      drawBanner(page, bold, font, "Two models per page");
      drawHalf(page, vehicles[index], photos[index], signedIn, bold, font, "top");
      drawHalf(page, vehicles[index + 1], photos[index + 1], signedIn, bold, font, "bottom");
      page.drawLine({ start: { x: 36, y: 396 }, end: { x: 576, y: 396 }, thickness: 0.6, color: rgb(0.82, 0.85, 0.88) });
      index += 2;
    } else {
      const page = pdf.addPage([612, 792]);
      drawBanner(page, bold, font, "One model per page");
      drawFull(page, vehicles[index], photos[index], signedIn, bold, font);
      index += 1;
    }
  }

  return pdf.save();
}

async function loadPhoto(pdf: PDFDocument, vehicle: VehicleRecord) {
  const url = vehicle.gallery[0] || vehicle.imageUrl;
  if (!url) return null;
  const jpeg = await fetchCatalogJpeg(url, { maxEdge: 1400, quality: 74 });
  if (!jpeg) return null;
  try {
    return await pdf.embedJpg(jpeg);
  } catch {
    return null;
  }
}

function drawFull(page: PDFPage, vehicle: VehicleRecord, photo: PDFImage | null, signedIn: boolean, bold: PDFFont, font: PDFFont) {
  drawPhoto(page, photo, { x: 36, y: 430, w: 540, h: 290 }, font);
  page.drawText(pdfText(vehicleTitle(vehicle), 70), { x: 36, y: 400, size: 16, font: bold, color: navy });
  let y = 378;
  for (const line of specLines(vehicle, signedIn)) {
    page.drawText(pdfText(line, 90), { x: 36, y, size: 11, font, color: ink });
    y -= 16;
  }
}

function drawHalf(
  page: PDFPage,
  vehicle: VehicleRecord,
  photo: PDFImage | null,
  signedIn: boolean,
  bold: PDFFont,
  font: PDFFont,
  slot: "top" | "bottom",
) {
  const top = slot === "top";
  drawPhoto(page, photo, { x: 36, y: top ? 552 : 168, w: 540, h: 168 }, font);
  page.drawText(pdfText(vehicleTitle(vehicle), 70), { x: 36, y: top ? 528 : 144, size: 13, font: bold, color: navy });
  let y = top ? 510 : 126;
  for (const line of specLines(vehicle, signedIn).slice(0, 6)) {
    page.drawText(pdfText(line, 90), { x: 36, y, size: 10, font, color: ink });
    y -= 13;
  }
}

function specLines(vehicle: VehicleRecord, signedIn: boolean) {
  return [
    [vehicle.trim, vehicle.body, vehicle.cab].filter(Boolean).join(" | "),
    [vehicle.engine, vehicle.cylinders ? `${vehicle.cylinders} cyl.` : "", vehicle.fuel].filter(Boolean).join(" | "),
    [vehicle.transmission, vehicle.drivetrain, steeringLabel(vehicle.steering)].filter(Boolean).join(" | "),
    [displayColor(vehicle.exteriorColor) ? `Exterior: ${displayColor(vehicle.exteriorColor)}` : "", displayColor(vehicle.interiorColor) ? `Interior: ${displayColor(vehicle.interiorColor)}` : ""].filter(Boolean).join(" | "),
    `Location: Miami | ${unitsLabel(vehicle.unitsAvailable)}`,
    `Catalog ID ${vehicle.id} | ${priceLabel(vehicle, signedIn)}`,
    emissionStandard(vehicle.emissions) ? `Emissions: ${emissionStandard(vehicle.emissions)}` : "",
    visibleMarket(vehicle.specMarket) ? `Spec market: ${vehicle.specMarket}` : "",
  ].filter(Boolean);
}

function drawPhoto(page: PDFPage, photo: PDFImage | null, box: { x: number; y: number; w: number; h: number }, font: PDFFont) {
  page.drawRectangle({ x: box.x, y: box.y, width: box.w, height: box.h, color: rgb(0.91, 0.93, 0.95) });
  if (!photo) {
    const label = "Photo unavailable";
    const width = font.widthOfTextAtSize(label, 11);
    page.drawText(label, {
      x: box.x + (box.w - width) / 2,
      y: box.y + box.h / 2 - 4,
      size: 11,
      font,
      color: rgb(0.4, 0.45, 0.52),
    });
    return;
  }
  const scale = Math.min(box.w / photo.width, box.h / photo.height);
  const width = photo.width * scale;
  const height = photo.height * scale;
  page.drawImage(photo, {
    x: box.x + (box.w - width) / 2,
    y: box.y + (box.h - height) / 2,
    width,
    height,
  });
}

function priceLabel(vehicle: VehicleRecord, signedIn: boolean) {
  if (signedIn && vehicle.priceUsd != null) return formatUsd(vehicle.priceUsd);
  return vehicle.priceUsd == null ? "Price on request" : "Sign in to view price";
}

function drawBanner(page: PDFPage, bold: PDFFont, font: PDFFont, caption: string) {
  page.drawRectangle({ x: 0, y: 744, width: 612, height: 48, color: navy });
  page.drawText("CAS AUTO", { x: 36, y: 762, size: 16, font: bold, color: rgb(1, 1, 1) });
  page.drawText(pdfText(`Miami | ${caption}`, 48), { x: 150, y: 764, size: 11, font, color: rgb(1, 1, 1) });
}

function pdfText(value: string, limit = 110) {
  return value.replace(/[^\x20-\x7E]/g, " ").replace(/\s+/g, " ").trim().slice(0, limit);
}

async function mapPool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>) {
  const results = new Array<R>(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await fn(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return results;
}
