"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { use, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { sendContactMessage } from "./actions";
import { FormField } from "@/components/shared/form-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/i18n/client";
import { resolveLng } from "@/i18n/settings";

/* komponent för kontakt-sidan, med formulär för namn, e-post och meddelande. Använder react-hook-form och zod för validering och hantering av formulärdata.
Vid inskickning skickas meddelandet via sendContactMessage-funktionen och användaren får feedback via toast-meddelanden. */

type FormValues = { name: string; email: string; message: string };

export default function ContactPage({
  params,
}: {
  params: Promise<{ lng: string }>;
}) {
  const lng = resolveLng(use(params).lng);
  const { t } = useTranslation("contact");
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(
      z.object({
        name: z.string().min(1, t("nameRequired")),
        email: z.email(t("emailInvalid")),
        message: z.string().min(1, t("messageRequired")),
      }),
    ),
  });

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    const result = await sendContactMessage({ ...values, lng });
    if ("error" in result) {
      toast.error(result.error);
      setSubmitting(false);
      return;
    }
    setSent(true);
    setSubmitting(false);
    reset();
  };

  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <h1 className="text-4xl text-foreground">{t("title")}</h1>
      <p className="mt-3 text-muted-foreground">{t("intro")}</p>

      {sent ? (
        <p className="mt-8 rounded-md bg-secondary px-4 py-3 text-sm text-secondary-foreground">
          {t("sentMessage")}
        </p>
      ) : (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-8 flex flex-col gap-4"
        >
          <FormField label={t("name")} error={errors.name?.message}>
            <Input {...register("name")} />
          </FormField>
          <FormField label={t("email")} error={errors.email?.message}>
            <Input type="email" {...register("email")} />
          </FormField>
          <FormField label={t("message")} error={errors.message?.message}>
            <Textarea rows={6} {...register("message")} />
          </FormField>
          <Button
            type="submit"
            variant="cta"
            size="lg"
            className="w-fit"
            disabled={submitting}
          >
            {submitting ? t("submitting") : t("submit")}
          </Button>
        </form>
      )}
    </div>
  );
}
