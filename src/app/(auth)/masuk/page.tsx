"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useActionState } from "react";
import { signIn } from "../actions";
import { FormMessage, SubmitButton } from "@/components/form-ui";
import { GoogleButton } from "../google-button";

function MasukForm() {
  const params = useSearchParams();
  const [state, action] = useActionState(signIn, undefined);
  const linkError = params.get("error") === "link";

  return (
    <>
      <h1 className="font-serif text-2xl">Masuk</h1>
      <p className="mt-1 text-sm text-stone-600">Selamat datang kembali.</p>

      {linkError && !state && (
        <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          Link sudah kedaluwarsa atau tidak valid. Silakan coba lagi.
        </p>
      )}

      <form action={action} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={params.get("next") ?? ""} />
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="input" autoComplete="email" />
        </div>
        <div>
          <div className="flex justify-between">
            <label className="label" htmlFor="password">Password</label>
            <Link href="/lupa-password" className="text-sm text-brand">Lupa password?</Link>
          </div>
          <input id="password" name="password" type="password" required className="input" autoComplete="current-password" />
        </div>
        <FormMessage state={state} />
        <SubmitButton>Masuk</SubmitButton>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-stone-400">
        <span className="h-px flex-1 bg-stone-200" /> atau <span className="h-px flex-1 bg-stone-200" />
      </div>
      <GoogleButton />

      <p className="mt-6 text-center text-sm text-stone-600">
        Belum punya akun? <Link href="/daftar" className="font-medium text-brand">Daftar</Link>
      </p>
    </>
  );
}

export default function MasukPage() {
  return (
    <Suspense>
      <MasukForm />
    </Suspense>
  );
}
