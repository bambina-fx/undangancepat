"use client";

import type { EventType } from "@/lib/constants";
import { DEMO_DATA, DEMO_PHOTOS } from "@/lib/templates/demo";
import type { TemplateDef } from "@/lib/templates/registry";
import { CoverPreview } from "./view";

/** Miniatur cover template (dirender 390×720 lalu diperkecil). */
export function TemplateThumb({ template, scale = 0.6, withPhoto = true }: { template: TemplateDef; scale?: number; withPhoto?: boolean }) {
  const type = template.eventType as EventType;
  return (
    <div className="relative overflow-hidden" style={{ width: 390 * scale, height: 720 * scale }}>
      <div className="pointer-events-none absolute left-0 top-0 origin-top-left" style={{ width: 390, height: 720, transform: `scale(${scale})` }}>
        <CoverPreview template={template} eventType={type} data={DEMO_DATA[type]} photo={withPhoto ? DEMO_PHOTOS[type][0] : undefined} />
      </div>
    </div>
  );
}
