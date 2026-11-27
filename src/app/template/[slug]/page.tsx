import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { InvitationView } from "@/components/invitation/view";
import { DEMO_DATA, DEMO_PHOTOS, DEMO_WISHES } from "@/lib/templates/demo";
import { TEMPLATES } from "@/lib/templates/registry";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ to?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const t = TEMPLATES.find((x) => x.slug === slug);
  return { title: t ? `Demo ${t.name} — UndanganCepat` : "Demo template", robots: { index: false } };
}

export default async function DemoPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { to } = await searchParams;
  const t = TEMPLATES.find((x) => x.slug === slug);
  if (!t) notFound();

  return (
    <InvitationView
      template={t}
      eventType={t.eventType}
      data={DEMO_DATA[t.eventType]}
      features={{ rsvp: true, wishes: true, watermark: false }}
      allowPhotos
      photos={DEMO_PHOTOS[t.eventType]}
      songUrl={null}
      guestName={to?.slice(0, 80) || "Bapak/Ibu Tamu"}
      wishes={DEMO_WISHES}
      mode="demo"
    />
  );
}
