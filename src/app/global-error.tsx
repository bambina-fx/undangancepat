"use client";

import { ErrorScreen } from "@/components/error-screen";

// Dipakai bila error terjadi di layout utama
export default function GlobalError(props: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="id">
      <body>
        <ErrorScreen {...props} />
      </body>
    </html>
  );
}
