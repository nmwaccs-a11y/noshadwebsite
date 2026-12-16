"use client";

import { useEffect, useState, useTransition } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import { Field, Area, SpamTraps, SubmitButton } from "./field";
import { submitEnquiry } from "@/app/actions/forms";
import { enquirySchema, type EnquiryInput } from "@/lib/validation/forms";
import { useWebsiteContent } from "@/components/providers/website-content";

/** Enquiry / quotation form. ?product=<slug> preselects the product. */
export function EnquiryForm() {
  const { products } = useWebsiteContent();
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: { type: "enquiry", product: "" },
  });
  const type = useWatch({ control, name: "type" });

  // ?product=<slug> (from a product page's quote button) preselects a quote.
  useEffect(() => {
    const pre = new URLSearchParams(window.location.search).get("product");
    if (pre && products.some((p) => p.slug === pre)) {
      setValue("product", pre);
      setValue("type", "quote");
    }
  }, [products, setValue]);

  const onSubmit = handleSubmit((data, e) => {
    const form = new FormData(e?.target as HTMLFormElement);
    Object.entries(data).forEach(([k, v]) => form.set(k, String(v ?? "")));
    start(async () => {
      const res = await submitEnquiry(form);
      if (!res.ok) return setResult({ ok: false, text: res.error });
      reset({ type: data.type, product: "" });
      setResult({
        ok: true,
        text: res.delivered
          ? "Thank you. We have your message and will reply soon."
          : "Thank you. Your message was received. (Email delivery is not configured yet: add Resend keys.)",
      });
    });
  });

  const status = pending ? "sending" : result?.ok ? "sent" : "idle";

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="relative grid gap-9"
      aria-describedby="form-status"
    >
      <SpamTraps />

      <fieldset>
        <legend className="mb-4 font-mono text-xs tracking-[0.2em] text-ash-dim uppercase">
          I would like to
        </legend>
        <div className="relative inline-flex rounded-full border border-line p-1">
          {(["quote", "enquiry"] as const).map((t) => (
            <label
              key={t}
              className="relative cursor-pointer rounded-full px-5 py-2.5 text-sm has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-copper-hot"
            >
              <input
                type="radio"
                value={t}
                {...register("type")}
                className="sr-only"
                onChange={() => setValue("type", t)}
                checked={type === t}
              />
              {type === t && (
                <motion.span
                  layoutId="type-pill"
                  className="absolute inset-0 rounded-full bg-copper"
                  transition={{ type: "spring", stiffness: 400, damping: 34 }}
                />
              )}
              <span
                className={`relative transition-colors ${type === t ? "text-ink" : "text-ash-dim"}`}
              >
                {t === "quote" ? "Request a quote" : "Ask a question"}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-9 md:grid-cols-2">
        <Field
          label="Your name"
          autoComplete="name"
          required
          {...register("name")}
          error={errors.name?.message}
        />
        <Field
          label="Company"
          autoComplete="organization"
          {...register("company")}
          error={errors.company?.message}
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
          {...register("phone")}
          error={errors.phone?.message}
        />
      </div>

      <div className="grid gap-9 md:grid-cols-2">
        <div className="relative">
          <label htmlFor="product" className="mb-1 block text-sm text-ash-dim">
            Product
          </label>
          <select
            id="product"
            {...register("product")}
            className="w-full appearance-none border-b border-line bg-transparent py-3 text-lg text-ash outline-none focus:border-copper"
          >
            <option value="" className="bg-ink-2">
              General / not sure
            </option>
            {products.map((p) => (
              <option key={p.slug} value={p.slug} className="bg-ink-2">
                {p.name}
              </option>
            ))}
          </select>
          <span aria-hidden className="pointer-events-none absolute right-1 bottom-4 text-copper">
            ↓
          </span>
        </div>
        {type === "quote" && (
          <Field
            label="Size / grade / quantity"
            {...register("quantity")}
            error={errors.quantity?.message}
            hint="e.g. gauge, dimensions, kg or metres"
          />
        )}
      </div>

      <Area label="Message" required {...register("message")} error={errors.message?.message} />

      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <SubmitButton status={status}>
          {type === "quote" ? "Send quote request" : "Send message"}
        </SubmitButton>
        <p
          id="form-status"
          role="status"
          className={`text-sm ${result?.ok === false ? "text-red-300" : "text-ash-dim"}`}
        >
          {result?.text}
        </p>
      </div>
    </form>
  );
}
