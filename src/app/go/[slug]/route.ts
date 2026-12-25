import { NextRequest, NextResponse } from "next/server";
import { redirects } from "@/config";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const destination = redirects[slug];

  if (!destination) {
    return NextResponse.json(
      { error: `No redirect configured for slug "${slug}".` },
      { status: 404 }
    );
  }

  // 307: preserves method and is never cached as permanent, so changing
  // config.ts and redeploying takes effect immediately for every visitor.
  return NextResponse.redirect(destination, 307);
}
