"use client";

import { useActionState } from "react";
import { updatePassword } from "../actions";
import { FormMessage, SubmitButton } from "@/components/form-ui";

export default function ResetPasswordPage() {
  const [state, action] = useActionState(updatePassword, undefined);
  return (
    <>
      <h1 className="font-serif text-2xl">Buat password baru</h1>
      <form action={action} className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="password">Password baru</label>
          <input id="password" name="password" type="password" required minLength={8} className="input" autoComplete="new-password" />
          <p className="mt-1 text-xs text-stone-500">Minimal 8 karakter, kombinasi huruf dan angka.</p>
        </div>
        <div>
          <label className="label" htmlFor="confirm">Ulangi password</label>
          <input id="confirm" name="confirm" type="password" required className="input" autoComplete="new-password" />
        </div>
        <FormMessage state={state} />
        <SubmitButton>Simpan password</SubmitButton>
      </form>
    </>
  );
}
