import { NextResponse } from "next/server";
import { apiError } from "@/lib/http";
import { createRequest } from "@/lib/requests";
import { createRequestSchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const input = createRequestSchema.parse(body);
    const created = await createRequest(input);
    return NextResponse.json({ request: created }, { status: 201 });
  } catch (error) {
    return apiError(error);
  }
}
