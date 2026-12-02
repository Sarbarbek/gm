import { getActiveDealers } from "@/lib/content-repository";
import { jsonOk, jsonError } from "@/lib/api-helpers";

export async function GET() {
  try {
    const dealers = await getActiveDealers();
    return jsonOk({ dealers });
  } catch {
    return jsonError("Failed to load dealers", 500);
  }
}
