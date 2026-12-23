"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Bug, Lightbulb, MessageCircle } from "lucide-react";
import { useEffect } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button, Dialog, FieldError, RadioGroup, TextArea, TextField } from "@/components/ui";
import { getFeedbackContext } from "@/features/feedback/client-context";
import { useSendFeedback } from "@/features/feedback/hooks/useSendFeedback";
import { FEEDBACK_MESSAGE_MAX, feedbackSchema, type FeedbackFormValues } from "@/schema/feedback.schema";
import { usePathname } from "@/i18next/navigation";

const TYPE_OPTIONS: { value: FeedbackType; icon: typeof Bug; key: string }[] = [
  { value: "BUG_REPORT", icon: Bug, key: "bug" },
  { value: "SUGGESTION", icon: Lightbulb, key: "suggestion" },
  { value: "FEEDBACK", icon: MessageCircle, key: "feedback" },
];

const EMPTY: FeedbackFormValues = { type: "BUG_REPORT", message: "" };

// "Contact us" (POST /tickets): pick what it is, write one message, send. It is
// one-way: our team answers by email when it needs to. The browser, OS, app
// version and the screen go along as `context`, never asked from the person.
export function FeedbackDialog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const { mutate: send, isPending } = useSendFeedback();
  const { control, handleSubmit, reset } = useForm<FeedbackFormValues>({ resolver: zodResolver(feedbackSchema), defaultValues: EMPTY });
  const message = useWatch({ control, name: "message" });
  const type = useWatch({ control, name: "type" });
  const typeKey = TYPE_OPTIONS.find(({ value }) => value === type)?.key ?? "bug";

  // Each opening starts empty
  useEffect(() => {
    if (isOpen) reset(EMPTY);
  }, [isOpen, reset]);

  const onSubmit = handleSubmit(({ type, message: text }) => {
    send({ type, message: text.trim(), context: getFeedbackContext(pathname) }, { onSuccess: onClose });
  });

  const formId = "feedback-form";
  return (
    <Dialog
      isOpen={isOpen}
      onOpenChange={(open) => !open && !isPending && onClose()}
      isDismissable={!isPending}
      size="md"
      title={t("feedback.title")}
      description={t("feedback.description")}
      footer={
        <>
          <Button variant="ghost" size="sm" disabled={isPending} onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" form={formId} size="sm" isLoading={isPending}>
            {t("feedback.send")}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        <Controller
          control={control}
          name="type"
          render={({ field, fieldState }) => (
            <div className="flex flex-col gap-1.5">
              <RadioGroup<FeedbackType>
                aria-label={t("feedback.typeLabel")}
                name="feedback-type"
                className="sm:grid-cols-1"
                value={field.value ?? null}
                onChange={field.onChange}
                options={TYPE_OPTIONS.map(({ value, icon: Icon, key }) => ({
                  value,
                  label: t(`feedback.types.${key}`),
                  description: t(`feedback.types.${key}Desc`),
                  icon: <Icon size={20} aria-hidden />,
                }))}
              />
              {fieldState.error && <FieldError role="alert">{t(fieldState.error.message ?? "")}</FieldError>}
            </div>
          )}
        />
        <Controller
          control={control}
          name="message"
          render={({ field, fieldState }) => (
            <TextField
              label={t("feedback.messageLabel")}
              isRequired
              error={fieldState.error && t(fieldState.error.message ?? "", { min: 10, max: FEEDBACK_MESSAGE_MAX })}
              description={t("feedback.messageHint", { length: message.trim().length, max: FEEDBACK_MESSAGE_MAX })}
            >
              {(p) => <TextArea {...p} {...field} rows={5} maxLength={FEEDBACK_MESSAGE_MAX} placeholder={t(`feedback.placeholders.${typeKey}`)} />}
            </TextField>
          )}
        />
        <p className="text-sm text-muted">{t("feedback.privacyNote")}</p>
      </form>
    </Dialog>
  );
}
