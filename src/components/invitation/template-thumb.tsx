"use client";

import { MotionConfig } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { EventType } from "@/lib/constants";
import { DEMO_DATA, DEMO_PHOTOS } from "@/lib/templates/demo";
import type { TemplateDef } from "@/lib/templates/registry";
import { CoverPreview } from "./view";

/**
 * Miniatur cover template (dirender 390×720 lalu diperkecil).
 * Hanya dirender saat mendekati layar, dan tanpa animasi berulang,
 * supaya galeri tetap ringan di HP.
 */
export function TemplateThumb({ template, scale = 0.6, withPhoto = true }: { template: TemplateDef; scale?: number; withPhoto?: boolean }) {
  const type = template.eventType as EventType;
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") return setVisible(true);
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="relative overflow-hidden" style={{ width: 390 * scale, height: 720 * scale, background: template.coverBg }}>
      {visible && (
        <MotionConfig reducedMotion="always">
          <div className="pointer-events-none absolute left-0 top-0 origin-top-left" style={{ width: 390, height: 720, transform: `scale(${scale})` }}>
            <CoverPreview template={template} eventType={type} data={DEMO_DATA[type]} photo={withPhoto ? DEMO_PHOTOS[type][0] : undefined} still />
          </div>
        </MotionConfig>
      )}
    </div>
  );
}
