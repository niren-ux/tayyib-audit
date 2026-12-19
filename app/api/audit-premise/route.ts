import { handlePremiseAudit } from "@/lib/ai/handlers";

export const runtime = "nodejs";

export async function POST(req: Request): Promise<Response> {
  return handlePremiseAudit(req);
}
