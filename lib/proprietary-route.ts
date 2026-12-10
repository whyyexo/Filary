import { NextResponse } from "next/server";

import { PROPRIETARY_OMITTED } from "@/lib/proprietary";

export const proprietaryJson = () =>
  NextResponse.json(
    { ok: false, error: "proprietary_omitted", message: PROPRIETARY_OMITTED },
    { status: 501, headers: { "Cache-Control": "private, no-store" } },
  );
