import { getAllCars } from "@/lib/cars-repository";
import { jsonOk, jsonError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const cars = await getAllCars(true);
    return jsonOk({ cars });
  } catch {
    return jsonError("Failed to load cars", 500);
  }
}
