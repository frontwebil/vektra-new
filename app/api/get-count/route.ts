import { getPrisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const count = await getPrisma().projectEntry.count();
  console.log(count);

  return NextResponse.json({
    count,
  });
}
