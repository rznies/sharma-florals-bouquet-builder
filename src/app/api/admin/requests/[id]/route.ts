import { NextResponse } from "next/server";
import { apiError } from "@/lib/http";
import { updateRequestStatus } from "@/lib/requests";
import { requestStatusSchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await context.params;
    const requestId = Number(id);
    if (!Number.isInteger(requestId) || requestId <= 0) {
      return NextResponse.json({ error: "That request does not exist." }, { status: 404 });
    }
    const body = await request.json().catch(() => null);
    const { status } = requestStatusSchema.parse(body);
    const updated = await updateRequestStatus(requestId, status);
    return NextResponse.json({ request: updated });
  } catch (error) {
    return apiError(error);
  }
}
