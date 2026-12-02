import { getActiveOffers } from "@/lib/content-repository";
import { jsonOk, jsonError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const offers = await getActiveOffers();
    return jsonOk({ offers });
  } catch {
    return jsonError("Failed to load offers", 500);
  }
}
