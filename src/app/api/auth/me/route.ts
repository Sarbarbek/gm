import { getServerSession } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api-helpers";

export async function GET() {
  const session = await getServerSession();
  if (!session) {
    return jsonError("Unauthorized", 401);
  }
  return jsonOk({ user: session });
}
