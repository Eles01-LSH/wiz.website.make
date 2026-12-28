import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const dynamic = "force-dynamic";

/**
 * Supabase 무료 요금제는 일정 기간 사용이 없으면 프로젝트를 자동으로 일시정지한다.
 * 이를 막기 위해 Vercel Cron(vercel.json)이 하루 한 번 호출해 가벼운 조회를 실행한다.
 * 누구나 읽을 수 있는 테이블의 키만 조회하고 데이터를 반환하지 않으므로 인증을 두지 않는다.
 */
export async function GET() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  const { error } = await supabase.from("event_settings").select("company").limit(1);
  if (error) {
    console.error("Supabase keep-alive 실패:", error.message);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
