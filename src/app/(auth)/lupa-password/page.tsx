"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset } from "../actions";
import { FormMessage, SubmitButton } from "@/components/form-ui";

export default function LupaPasswordPage() {
  const [state, action] = useActionState(requestPasswordReset, undefined);
  return (
    <>
      <h1 className="font-serif text-2xl">Lupa password</h1>
      <p className="mt-1 text-sm text-stone-600">Masukkan email Anda, kami kirim link untuk membuat password baru.</p>
      <form action={action} className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required className="input" />
        </div>
        <FormMessage state={state} />
        <SubmitButton>Kirim link reset</SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm">
        <Link href="/masuk" className="text-brand">Kembali ke halaman masuk</Link>
      </p>
    </>
  );
}
