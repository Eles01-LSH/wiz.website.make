import type { Metadata } from "next";
import { getEventSettings, getContentAssets } from "@/lib/opening/settings";
import { isRsvpOpen } from "@/lib/opening/validation";
import { CS_MEDICAL_THEME } from "@/data/companies";
import { formatEventDateLabel, getWeekdayLabels } from "@/lib/opening/format";
import CoverSection from "@/components/invitation/CoverSection";
import InvitationSection from "@/components/invitation/InvitationSection";
import LocationSection from "@/components/invitation/LocationSection";
import RsvpSection from "@/components/invitation/RsvpSection";
import ShareBar from "@/components/invitation/ShareBar";

export const dynamic = "force-dynamic";

const theme = CS_MEDICAL_THEME;

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getEventSettings(theme.slug);
  const title = settings.title || "CS메디칼 초청장";
  const description = settings.eventDate
    ? `${formatEventDateLabel(settings.eventDate)} ${settings.eventTimeLabel} | ${settings.venueName}`
    : "행사 정보는 추후 안내드립니다.";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: theme.basePath,
      siteName: "CS메디칼",
      locale: "ko_KR",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: { index: false, follow: false },
  };
}

export default async function CsMedicalInvitationPage() {
  const [settings, parkingImages] = await Promise.all([
    getEventSettings(theme.slug),
    getContentAssets(theme.slug, "parking_image"),
  ]);

  const eventDateLabel = formatEventDateLabel(settings.eventDate);
  const weekday = getWeekdayLabels(settings.eventDate);
  const isOpen = isRsvpOpen(settings);

  return (
    <main style={{ backgroundColor: theme.bg }}>
      <ShareBar
        theme={theme}
        shareDescription={
          settings.eventDate
            ? `${eventDateLabel} (${weekday.ko}) ${settings.eventTimeLabel} | ${settings.venueName}`
            : "행사 정보는 추후 안내드립니다."
        }
      />

      <CoverSection
        theme={theme}
        title={settings.title}
        eventDateLabel={eventDateLabel}
        eventTimeLabel={settings.eventTimeLabel}
        venueName={settings.venueName}
      />

      <InvitationSection
        theme={theme}
        inviteMessage={settings.inviteMessage}
        signature={settings.signature}
        dinnerNotice={settings.dinnerNotice}
        noFlowerNotice={settings.noFlowerNotice}
        contactPhone={settings.contactPhone}
        showEmphasisDivider={false}
      />

      <RsvpSection theme={theme} company={theme.slug} isOpen={isOpen} />

      <LocationSection
        theme={theme}
        venueName={settings.venueName}
        venueAddress={settings.venueAddress}
        venueDetail={settings.venueDetail}
        mapImageUrl={settings.mapImageUrl}
        parkingNotice={settings.parkingNotice}
        parkingImages={parkingImages}
      />
    </main>
  );
}
