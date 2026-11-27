"use client";

import { MotionConfig } from "motion/react";
import { DialogProvider } from "./dialog";
import { SoundProvider } from "./sound-provider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    // Animasi otomatis dikurangi untuk pengguna yang mengaktifkan "kurangi gerakan"
    <MotionConfig reducedMotion="user">
      <SoundProvider />
      <DialogProvider>{children}</DialogProvider>
    </MotionConfig>
  );
}
