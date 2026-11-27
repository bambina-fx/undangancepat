"use client";

import { MotionConfig } from "motion/react";
import { SoundProvider } from "./sound-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    // Animasi otomatis dikurangi untuk pengguna yang mengaktifkan "kurangi gerakan"
    <MotionConfig reducedMotion="user">
      <SoundProvider />
      {children}
    </MotionConfig>
  );
}
