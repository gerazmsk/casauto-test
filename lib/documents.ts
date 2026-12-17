import "server-only";

import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import ExcelJS from "exceljs";
import sharp from "sharp";
import { emissionStandard } from "@/lib/catalog-filters";
import { displayColor, formatUsd, steeringLabel, unitsLabel, vehicleTitle, type VehicleRecord } from "@/lib/vehicles";

const navy = rgb(14 / 255, 28 / 255, 54 / 255);
const ink = rgb(0.12, 0.16, 0.22);
const muted = rgb(0.4, 0.45, 0.52);

export function downloadBaseName(vehicle: VehicleRecord) {
  const stock = vehicle.stockNumber.split(/[\s,]+/).find(Boolean) || vehicle.id;
  return `${stock} - ${vehicle.make} ${vehicle.model}`
    .replace(/[^\w.\- ()]+/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 120);
}

export async function buildPhotosPdf(vehicle: VehicleRecord) {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const title = vehicleTitle(vehicle);
  const color = displayColor(vehicle.exteriorColor);
  const stock = vehicle.stockNumber.split(/[\s,]+/).find(Boolean) || vehicle.id;

  const cover = pdf.addPage([612, 792]);
  cover.drawRectangle({ x: 0, y: 720, width: 612, height: 72, color: navy });
  cover.drawText("CAS AUTO", { x: 48, y: 748, size: 22, font: bold, color: rgb(1, 1, 1) });
  cover.drawText("Miami", { x: 48, y: 730, size: 11, font, color: rgb(1, 1, 1) });
  cover.drawText(title, { x: 48, y: 640, size: 28, font: bold, color: navy });
  let cursor = 600;
  for (const line of [vehicle.trim, color, "Location: Miami", unitsLabel(vehicle.unitsAvailable)].filter(Boolean)) {
    cover.drawText(line, { x: 48, y: cursor, size: 14, font, color: ink });
    cursor -= 24;
  }
  drawFooter(cover, font, stock);

  for (const url of vehicle.gallery) {
    const jpeg = await fetchJpeg(url);
    if (!jpeg) continue;
    const image = await pdf.embedJpg(jpeg);
    const page = pdf.addPage([612, 792]);
    const margin = 36;
    const maxWidth = 612 - margin * 2;
    const maxHeight = 680;
    const scale = Math.min(maxWidth / image.width, maxHeight / image.height, 1);
    const width = image.width * scale;
    const height = image.height * scale;
    page.drawImage(image, {
      x: (612 - width) / 2,
      y: 80 + (maxHeight - height) / 2,
      width,
      height,
    });
    drawFooter(page, font, stock);
  }

  return pdf.save();
}

export async function buildSpecWorkbook(vehicle: VehicleRecord) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "CAS Auto";
  const specs = workbook.addWorksheet("Specs");
  const price = vehicle.priceUsd == null ? "Price on request" : formatUsd(vehicle.priceUsd);
  const rows: Array<[string, string]> = [
    ["Make", vehicle.make],
    ["Model", vehicle.model],
    ["Year", String(vehicle.year)],
    ["Trim", vehicle.trim],
    ["Full description", vehicle.fullTitle || vehicleTitle(vehicle)],
    ["Body type", vehicle.body],
    ["Cab type", vehicle.cab],
    ["Engine", vehicle.engine],
    ["Cylinders", vehicle.cylinders],
    ["Fuel", vehicle.fuel],
    ["Transmission", vehicle.transmission],
    ["Drivetrain", vehicle.drivetrain],
    ["Steering", steeringLabel(vehicle.steering)],
    ["Emission standard", emissionStandard(vehicle.emissions)],
    ["Exterior color", displayColor(vehicle.exteriorColor)],
    ["Interior color", displayColor(vehicle.interiorColor)],
    ["Title type", vehicle.titleType],
    ["Location", "Miami"],
    ["Units available", unitsLabel(vehicle.unitsAvailable)],
    ["Price", price],
  ];
  specs.columns = [
    { header: "Field", key: "field", width: 24 },
    { header: "Value", key: "value", width: 64 },
  ];
  for (const [field, value] of rows) specs.addRow({ field, value });
  specs.getRow(1).font = { bold: true };

  const equipment = workbook.addWorksheet("Equipment");
  equipment.columns = [{ header: "Item", key: "item", width: 80 }];
  for (const item of vehicle.equipment) equipment.addRow({ item });
  if (vehicle.equipment.length === 0) equipment.addRow({ item: "" });
  equipment.getRow(1).font = { bold: true };

  const buffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(buffer);
}

function drawFooter(page: ReturnType<PDFDocument["addPage"]>, font: Awaited<ReturnType<PDFDocument["embedFont"]>>, stock: string) {
  page.drawText(`Stock ${stock}`, { x: 48, y: 32, size: 9, font, color: muted });
  page.drawText("CAS Auto · Miami", { x: 430, y: 32, size: 9, font, color: muted });
}

export async function fetchCatalogJpeg(url: string, options?: { maxEdge?: number; quality?: number }) {
  if (!isAllowedImageUrl(url)) return null;
  try {
    const host = new URL(url).hostname;
    const address = await lookup(host);
    if (isPrivateAddress(address.address)) return null;
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) return null;
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length === 0 || bytes.length > 8_000_000) return null;
    let pipeline = sharp(bytes).rotate();
    if (options?.maxEdge) {
      pipeline = pipeline.resize({
        width: options.maxEdge,
        height: options.maxEdge,
        fit: "inside",
        withoutEnlargement: true,
      });
    }
    return await pipeline.jpeg({ quality: options?.quality ?? 80 }).toBuffer();
  } catch {
    return null;
  }
}

async function fetchJpeg(url: string) {
  return fetchCatalogJpeg(url);
}

function isAllowedImageUrl(value: string) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    const host = url.hostname.toLowerCase();
    if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) return false;
    if (isIP(host) && isPrivateAddress(host)) return false;
    return true;
  } catch {
    return false;
  }
}

function isPrivateAddress(address: string) {
  const ip = address.toLowerCase();
  if (ip === "::1" || ip.startsWith("fc") || ip.startsWith("fd") || ip.startsWith("fe80")) return true;
  if (ip.startsWith("10.") || ip.startsWith("127.") || ip.startsWith("0.") || ip.startsWith("169.254.") || ip.startsWith("192.168.")) {
    return true;
  }
  return /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip);
}
