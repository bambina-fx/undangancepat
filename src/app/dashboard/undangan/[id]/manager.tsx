"use client";

import { useState } from "react";
import type { Invitation, Order, Package, Rsvp, Song, Template, Wish } from "@/lib/types";
import { EditorTab } from "./editor-tab";
import { PaymentTab } from "./payment-tab";
import { PhotosTab } from "./photos-tab";
import { GuestsTab } from "./guests-tab";
import { RsvpTab, WishesTab } from "./responses-tab";

export type Settings = {
  adminWhatsapp: string;
  bankAccounts: { bank: string; number: string; holder: string }[];
  revisionPrice: number;
  extensionPrice: number | null;
};

export type ManagerProps = {
  invitation: Invitation;
  pkg: Package;
  packages: Package[];
  templates: Template[];
  songs: Song[];
  orders: Order[];
  wishes: Wish[];
  rsvps: Rsvp[];
  photos: { id: string; file_path: string }[];
  settings: Settings;
};

export function Manager(props: ManagerProps) {
  const { invitation, pkg, orders } = props;
  const openOrders = orders.filter((o) => o.status === "waiting_payment" || o.status === "waiting_verification");

  const tabs = [
    { key: "editor", label: "Isi Undangan" },
    { key: "payment", label: invitation.status === "draft" ? "Pembayaran" : "Pembayaran & Revisi", badge: openOrders.length },
    { key: "photos", label: "Foto", hidden: pkg.max_photos === 0 },
    { key: "guests", label: "Tamu & Link" },
    { key: "rsvp", label: "RSVP", hidden: !pkg.features.rsvp },
    { key: "wishes", label: "Ucapan", hidden: !pkg.features.wishes },
  ].filter((t) => !t.hidden);

  const [tab, setTab] = useState("editor");

  return (
    <div className="mt-6">
      <div className="-mx-4 flex gap-1 overflow-x-auto border-b border-stone-200 px-4">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium ${
              tab === t.key ? "border-brand text-brand" : "border-transparent text-stone-500 hover:text-ink"
            }`}
          >
            {t.label}
            {!!t.badge && (
              <span className="ml-1.5 rounded-full bg-amber-100 px-1.5 text-xs text-amber-800">{t.badge}</span>
            )}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === "editor" && <EditorTab {...props} goToPayment={() => setTab("payment")} />}
        {tab === "payment" && <PaymentTab {...props} />}
        {tab === "photos" && <PhotosTab {...props} />}
        {tab === "guests" && <GuestsTab {...props} />}
        {tab === "rsvp" && <RsvpTab {...props} />}
        {tab === "wishes" && <WishesTab {...props} />}
      </div>
    </div>
  );
}
