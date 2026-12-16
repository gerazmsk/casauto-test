import "server-only";

import fs from "fs";
import path from "path";
import { connection } from "next/server";
import { parseInventory, type InventoryData } from "@/lib/vehicles";

export class InventoryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InventoryError";
  }
}

export async function loadInventory(): Promise<InventoryData> {
  await connection();
  const filePath = path.join(process.cwd(), "data", "inventory.csv");
  let raw: string;
  try {
    raw = fs.readFileSync(filePath, "utf8");
  } catch {
    throw new InventoryError("The inventory file data/inventory.csv could not be read.");
  }

  try {
    return parseInventory(raw);
  } catch (error) {
    const message = error instanceof Error ? error.message : "The inventory table could not be read.";
    throw new InventoryError(message);
  }
}
