import { NextRequest, NextResponse } from "next/server";
import { insertEvent } from "@/lib/db";

export const runtime = "nodejs";

interface TrackBody {
  visitorId?: string;
  name?: string;
  props?: Record<string, string>;
  path?: string;
  referrer?: string;
}

// Bot/scanner: không ghi vào DB để số liệu sạch (vd bot dò /wp-admin, .php)
const BOT_UA = /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|python|curl|wget|axios|go-http/i;
const JUNK_PATH = /^\/(wp-|xmlrpc)|\.(php|env|asp|aspx|jsp)$/i;

// Chỉ nhận tối đa 20 cặp key/value dạng chuỗi ngắn — chặn payload rác làm phình DB
function cleanProps(input: unknown): Record<string, string> | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(input).slice(0, 20)) {
    if (typeof v === "string" || typeof v === "number") out[k.slice(0, 40)] = String(v).slice(0, 255);
  }
  return Object.keys(out).length ? out : null;
}

export async function POST(req: NextRequest) {
  if (BOT_UA.test(req.headers.get("user-agent") ?? "")) {
    return new NextResponse(null, { status: 204 });
  }
  // sendBeacon gửi dưới dạng text/plain hoặc blob → đọc text rồi parse cho chắc
  let body: TrackBody;
  try {
    const text = await req.text();
    body = text ? JSON.parse(text) : {};
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const visitorId = body.visitorId?.trim();
  const name = body.name?.trim();

  // Bỏ qua nếu thiếu dữ liệu thiết yếu — không coi là lỗi nghiêm trọng
  if (!visitorId || !name || (body.path && JUNK_PATH.test(body.path))) {
    return new NextResponse(null, { status: 204 });
  }

  try {
    await insertEvent({
      visitorId: visitorId.slice(0, 40),
      name: name.slice(0, 60),
      props: cleanProps(body.props),
      path: body.path?.slice(0, 255) ?? null,
      referrer: body.referrer?.slice(0, 255) ?? null,
    });
  } catch (err) {
    // Ghi log lỗi nhưng không phá trải nghiệm — tracking không bao giờ làm hỏng UX
    console.error("Track API error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  return NextResponse.json({ ok: true }, { status: 201 });
}
