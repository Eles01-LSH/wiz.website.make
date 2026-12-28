import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import { getEventSettings } from "@/lib/opening/settings";
import { formatEventDateLabel } from "@/lib/opening/format";
import { OPENING_SHARE_TITLE } from "@/data/opening";
import { WIZ_THEME } from "@/data/companies";

const montserrat = Montserrat({
  weight: ["500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-opening-en",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getEventSettings(WIZ_THEME.slug);
  const description = `${formatEventDateLabel(settings.eventDate)} (토) ${settings.eventTimeLabel} | ${settings.venueName}`;

  return {
    title: OPENING_SHARE_TITLE,
    description,
    openGraph: {
      title: OPENING_SHARE_TITLE,
      description,
      url: "/invitation",
      siteName: "WIZ CNI",
      locale: "ko_KR",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: OPENING_SHARE_TITLE,
      description,
    },
    robots: { index: false, follow: false },
  };
}

export default function InvitationLayout({ children }: { children: React.ReactNode }) {
  return <div className={montserrat.variable}>{children}</div>;
}
