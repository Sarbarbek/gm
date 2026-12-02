import { getCarBySlug } from "@/lib/cars-repository";
import { jsonOk, jsonError } from "@/lib/api-helpers";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const car = await getCarBySlug(slug);
    if (!car) {
      return jsonError("Car not found", 404);
    }
    return jsonOk({ car });
  } catch {
    return jsonError("Failed to load car", 500);
  }
}
