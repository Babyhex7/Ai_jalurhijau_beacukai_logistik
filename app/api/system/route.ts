import { connection, NextResponse } from "next/server";
import { getEngineStatus } from "@/lib/ai";

export async function GET() {
  await connection();
  return NextResponse.json(getEngineStatus(), {
    headers: { "Cache-Control": "no-store" },
  });
}
