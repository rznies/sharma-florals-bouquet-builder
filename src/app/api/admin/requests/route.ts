import { NextResponse } from "next/server";
import { apiError } from "@/lib/http";
import { listRequests } from "@/lib/requests";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const requests = await listRequests();
    return NextResponse.json({ requests }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return apiError(error);
  }
}
