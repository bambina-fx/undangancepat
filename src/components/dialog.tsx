"use client";

import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

type ConfirmOpts = { title: string; message?: string; confirmText?: string; cancelText?: string; danger?: boolean };
type PromptOpts = ConfirmOpts & { defaultValue?: string; placeholder?: string };

type DialogState =
  | (ConfirmOpts & { kind: "confirm"; resolve: (v: boolean) => void })
  | (PromptOpts & { kind: "prompt"; resolve: (v: string | null) => void });

type Api = {
  confirm: (o: ConfirmOpts) => Promise<boolean>;
  prompt: (o: PromptOpts) => Promise<string | null>;
};

const Ctx = createContext<Api | null>(null);

/** Pengganti confirm()/prompt() bawaan browser, tampil sebagai pop up website. */
export function useDialog() {
  const api = useContext(Ctx);
  if (!api) throw new Error("useDialog harus di dalam <DialogProvider>");
  return api;
}

export function DialogProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DialogState | null>(null);
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const confirm = useCallback((o: ConfirmOpts) => new Promise<boolean>((resolve) => setState({ ...o, kind: "confirm", resolve })), []);
  const prompt = useCallback(
    (o: PromptOpts) =>
      new Promise<string | null>((resolve) => {
        setValue(o.defaultValue ?? "");
        setState({ ...o, kind: "prompt", resolve });
      }),
    [],
  );

  function close(ok: boolean) {
    if (!state) return;
    if (state.kind === "confirm") state.resolve(ok);
    else state.resolve(ok ? value : null);
    setState(null);
  }

  useEffect(() => {
    if (!state) return;
    if (state.kind === "prompt") setTimeout(() => inputRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <Ctx.Provider value={{ confirm, prompt }}>
      {children}
      <AnimatePresence>
        {state && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/45 p-4 backdrop-blur-sm sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => close(false)}
          >
            <motion.div
              role="alertdialog"
              aria-modal="true"
              aria-label={state.title}
              initial={{ y: 30, scale: 0.96, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 20, scale: 0.97, opacity: 0 }}
              transition={{ type: "spring", bounce: 0.25, duration: 0.35 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
            >
              <h3 className="font-serif text-xl">{state.title}</h3>
              {state.message && <p className="mt-2 whitespace-pre-line text-sm text-stone-600">{state.message}</p>}
              {state.kind === "prompt" && (
                <textarea
                  ref={inputRef}
                  rows={3}
                  className="input mt-4"
                  value={value}
                  placeholder={state.placeholder}
                  onChange={(e) => setValue(e.target.value)}
                />
              )}
              <div className="mt-6 flex gap-3">
                <button onClick={() => close(false)} className="btn-outline flex-1">
                  {state.cancelText ?? "Batal"}
                </button>
                <button onClick={() => close(true)} className={`${state.danger ? "btn bg-red-600 text-white shadow-[0_4px_0_0_#991b1b] hover:-translate-y-0.5 active:translate-y-[3px] active:shadow-[0_1px_0_0_#991b1b]" : "btn-primary"} flex-1`}>
                  {state.confirmText ?? "Ya, lanjutkan"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Ctx.Provider>
  );
}
