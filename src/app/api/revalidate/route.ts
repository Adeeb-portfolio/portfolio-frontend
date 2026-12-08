import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/config/site";

export async function POST(request: Request) {
  const configuredSecret = process.env.REVALIDATE_SECRET?.trim();
  if (configuredSecret) {
    const headerSecret = request.headers.get("x-revalidate-secret")?.trim();
    const requestOrigin = request.headers.get("origin")?.replace(/\/$/, "");
    const expectedOrigin = SITE_CONFIG.siteUrl.replace(/\/$/, "");
    const sameOriginBrowser = Boolean(requestOrigin && requestOrigin === expectedOrigin);

    if (headerSecret !== configuredSecret && !sameOriginBrowser) {
      return NextResponse.json(
        { success: false, message: "Unauthorized revalidation request." },
        { status: 401 }
      );
    }
  }

  try {
    revalidateTag("portfolio", "max");
    revalidatePath("/", "layout");
    return NextResponse.json({
      success: true,
      revalidated: true,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Revalidation failed.",
      },
      { status: 500 }
    );
  }
}
