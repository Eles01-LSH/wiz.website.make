import { ImageResponse } from "next/og";
import { getEventSettings } from "@/lib/opening/settings";
import { formatEventDateLabel, getWeekdayLabels } from "@/lib/opening/format";
import { WIZ_THEME } from "@/data/companies";

// fetch(new URL("./파일", import.meta.url)) 패턴은 Node.js 런타임에서 URL 파싱이
// 깨진다("Failed to parse URL from /_next/static/media/...") — Edge 런타임에서만
// 제대로 동작한다.
export const runtime = "edge";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = "";
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

export default async function OpeningOpenGraphImage() {
  const settings = await getEventSettings(WIZ_THEME.slug);
  // public/ 아래 파일은 Vercel 서버리스 함수 번들에 포함되지 않아 fs로 읽으면
  // ENOENT가 난다 — 라우트와 같은 폴더에 로고를 두고 이렇게 읽어야 안전하다.
  const logoData = await fetch(new URL("./logo-mark.png", import.meta.url)).then((res) => res.arrayBuffer());
  const logoSrc = `data:image/png;base64,${arrayBufferToBase64(logoData)}`;
  const weekday = getWeekdayLabels(settings.eventDate);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#080D17",
          color: "#F5F7FB",
          fontFamily: "sans-serif",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} width={200} alt="" />
        <div style={{ marginTop: 36, fontSize: 56, fontWeight: 700, letterSpacing: -1 }}>
          GRAND OPENING
        </div>
        <div style={{ marginTop: 20, fontSize: 30, color: "#A8B5C9" }}>
          {`${formatEventDateLabel(settings.eventDate)} (${weekday.ko}) ${settings.eventTimeLabel}`}
        </div>
        <div style={{ marginTop: 8, fontSize: 26, color: "#A8B5C9" }}>{settings.venueName}</div>
      </div>
    ),
    { ...size }
  );
}
