"use client";

import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FileUp } from "lucide-react";
import { Field, Area, SpamTraps, SubmitButton } from "./field";
import { submitApplication } from "@/app/actions/forms";
import {
  applicationSchema,
  CV_MAX_BYTES,
  CV_TYPES,
  type ApplicationInput,
} from "@/lib/validation/forms";

export function CareerForm() {
  const [pending, start] = useTransition();
  const [cvError, setCvError] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0); // remounts the input to clear it
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ApplicationInput>({ resolver: zodResolver(applicationSchema) });

  const checkFile = (f?: File | null) => {
    if (!f) return "Please attach your CV.";
    if (f.size > CV_MAX_BYTES) return "Your CV must be 5 MB or smaller.";
    if (!CV_TYPES.includes(f.type)) return "Please upload your CV as PDF or Word.";
    return "";
  };

  const onSubmit = handleSubmit(
    (_, e) => {
      const err = checkFile(file);
      setCvError(err);
      if (err) return;
      const form = new FormData(e?.target as HTMLFormElement);
      start(async () => {
        const res = await submitApplication(form);
        if (!res.ok) return setResult({ ok: false, text: res.error });
        reset();
        setFile(null);
        setFileKey((k) => k + 1);
        setResult({
          ok: true,
          text: res.delivered
            ? "Thank you. Your application has been received."
            : "Thank you. Your application was received. (Email delivery is not configured yet.)",
        });
      });
    },
    () => setCvError(checkFile(file)),
  );

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      encType="multipart/form-data"
      className="relative grid gap-9"
    >
      <SpamTraps />
      <div className="grid gap-9 md:grid-cols-2">
        <Field
          label="Full name"
          autoComplete="name"
          required
          {...register("name")}
          error={errors.name?.message}
        />
        <Field
          label="Position you're applying for"
          {...register("position")}
          error={errors.position?.message}
          hint="Leave blank for a general application"
        />
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          required
          {...register("email")}
          error={errors.email?.message}
        />
        <Field
          label="Phone"
          type="tel"
          autoComplete="tel"
          required
          {...register("phone")}
          error={errors.phone?.message}
        />
      </div>
      <Area label="About you (optional)" {...register("message")} error={errors.message?.message} />

      <div>
        <label
          htmlFor="cv"
          data-cursor="Upload"
          className="group flex cursor-pointer items-center gap-5 rounded-2xl border border-dashed border-line p-6 transition-colors duration-300 hover:border-copper has-[:focus-visible]:border-copper"
        >
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ink-3 text-copper transition-transform duration-500 ease-metal group-hover:-translate-y-1">
            <FileUp size={20} aria-hidden />
          </span>
          <span>
            <span className="block text-ash">
              {file?.name || "Attach your CV"} <span className="text-copper">*</span>
            </span>
            <span className="text-sm text-ash-dim">PDF or Word, up to 5 MB</span>
          </span>
          <input
            key={fileKey}
            id="cv"
            name="cv"
            type="file"
            accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            aria-invalid={!!cvError}
            aria-describedby={cvError ? "cv-err" : undefined}
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              setFile(f ?? null);
              setCvError(f ? checkFile(f) : "");
            }}
          />
        </label>
        {cvError && (
          <p id="cv-err" role="alert" className="mt-2 text-sm text-red-300">
            {cvError}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <SubmitButton status={pending ? "sending" : result?.ok ? "sent" : "idle"}>
          Send application
        </SubmitButton>
        <p
          role="status"
          className={`text-sm ${result?.ok === false ? "text-red-300" : "text-ash-dim"}`}
        >
          {result?.text}
        </p>
      </div>
    </form>
  );
}
