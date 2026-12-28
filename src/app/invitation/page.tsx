import { getEventSettings, getContentAssets } from "@/lib/opening/settings";
import { isRsvpOpen } from "@/lib/opening/validation";
import { WIZ_THEME } from "@/data/companies";
import { formatEventDateLabel, getWeekdayLabels } from "@/lib/opening/format";
import CoverSection from "@/components/invitation/CoverSection";
import InvitationSection from "@/components/invitation/InvitationSection";
import LocationSection from "@/components/invitation/LocationSection";
import RsvpSection from "@/components/invitation/RsvpSection";
import ShareBar from "@/components/invitation/ShareBar";

export const dynamic = "force-dynamic";

const theme = WIZ_THEME;

export default async function InvitationPage() {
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
        shareDescription={`${eventDateLabel} (${weekday.ko}) ${settings.eventTimeLabel} | ${settings.venueName}`}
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
