"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import type { FormResult } from "@/lib/studio-types";

type Action = (previous: FormResult, form: FormData) => Promise<FormResult>;

export function useStudioForm(action: Action) {
  const [result, submit, pending] = useActionState(action, {});
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => submit(form));
  }
  return { result, pending, onSubmit, formAction: submit };
}

export function FormMessage({ result }: { result: FormResult }) {
  if (result.error) return <p className="form-message form-message--error" role="alert">{result.error}</p>;
  if (result.success) return <p className="form-message" role="status">{result.success}</p>;
  return null;
}
