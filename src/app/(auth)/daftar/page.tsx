"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUp } from "../actions";
import { FormMessage, SubmitButton } from "@/components/form-ui";
import { GoogleButton } from "../google-button";

export default function DaftarPage() {
  const [state, action] = useActionState(signUp, undefined);

  if (state?.success) {
    return (
      <div className="text-center">
        <h1 className="font-serif text-2xl">Cek email Anda</h1>
        <p className="mt-3 text-sm text-stone-600">{state.success}</p>
        <Link href="/masuk" className="btn-outline mt-6">
          Ke halaman masuk
        </Link>
      </div>
    );
  }

  return (
    <>
      <h1 className="font-serif text-2xl">Buat akun</h1>
      <p className="mt-1 text-sm text-stone-600">Daftar untuk mulai membuat undangan.</p>

      <form action={action} className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="full_name">Nama lengkap</label>
          <input id="full_name" name="full_name" required className="input" autoComplete="name" />
        </div>
        <div>
          <label className="label" htmlFor="whatsapp">No. WhatsApp</label>
          <input id="whatsapp" name="whatsapp" required className="input" inputMode="tel" placeholder="081234567890" autoComplete="tel" />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="input" autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required minLength={8} className="input" autoComplete="new-password" />
          <p className="mt-1 text-xs text-stone-500">Minimal 8 karakter, kombinasi huruf dan angka.</p>
        </div>
        <div>
          <label className="label" htmlFor="confirm">Ulangi password</label>
          <input id="confirm" name="confirm" type="password" required className="input" autoComplete="new-password" />
        </div>
        <label className="flex items-start gap-2 text-sm text-stone-600">
          <input type="checkbox" name="terms" required className="mt-1" />
          <span>
            Saya menyetujui <Link href="/syarat" className="text-brand underline">Syarat & Ketentuan</Link> dan{" "}
            <Link href="/privasi" className="text-brand underline">Kebijakan Privasi</Link>.
          </span>
        </label>
        <FormMessage state={state} />
        <SubmitButton>Daftar</SubmitButton>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-stone-400">
        <span className="h-px flex-1 bg-stone-200" /> atau <span className="h-px flex-1 bg-stone-200" />
      </div>
      <GoogleButton />

      <p className="mt-6 text-center text-sm text-stone-600">
        Sudah punya akun? <Link href="/masuk" className="font-medium text-brand">Masuk</Link>
      </p>
    </>
  );
}
