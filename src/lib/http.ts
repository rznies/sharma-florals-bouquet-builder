import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { RequestError } from "./requests";

export function apiError(error: unknown) {
  if (error instanceof RequestError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  if (error instanceof ZodError) {
    const message = error.issues[0]?.message ?? "";
    const isRawMessage = /^(Too big|Too small|Invalid input|Invalid option|Unrecognized key)/i.test(
      message,
    );
    return NextResponse.json(
      { error: isRawMessage || !message ? "Please check the form and try again." : message },
      { status: 400 },
    );
  }

  console.error(error);
  return NextResponse.json(
    { error: "Something went wrong. Please try again." },
    { status: 500 },
  );
}
