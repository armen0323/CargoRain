"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { FormProvider, type FieldValues, type Path, type UseFormReturn } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button, Card, FieldSkeleton, Skeleton, StepProgress } from "@/components/ui";

interface StepFormProps<T extends FieldValues, S extends string> {
  // Made by the caller with useForm + zodResolver(schema). Continue stays
  // enabled: it validates the step's fields and focuses the first error.
  form: UseFormReturn<T>;
  steps: readonly S[];
  // The fields validated before leaving each step
  stepFields: Record<S, Path<T>[]>;
  // i18n key prefix: the step heading reads `${i18nPrefix}.${step}.title / .subtitle`
  i18nPrefix: string;
  renderStep: (step: S, goToStep: (step: S) => void) => ReactNode;
  // Called with the validated values from the last step
  onSubmit: (values: T) => void;
  isPending: boolean;
  // The last step's button, e.g. "Post freight" or "Save changes"
  submitLabel: string;
}

// A step-by-step form in a card: progress, the step's heading, its fields,
// Back / Continue. Continue lights up once the step is valid. Shared by the
// load and truck forms (mobile: components/step-form).
export function StepForm<T extends FieldValues, S extends string>({ form, steps, stepFields, i18nPrefix, renderStep, onSubmit, isPending, submitLabel }: StepFormProps<T, S>) {
  const { t } = useTranslation();
  const total = steps.length;
  const [step, setStep] = useState(0);
  const stepKey = steps[step];
  const isLastStep = step === total - 1;

  const goToIndex = (next: number) => {
    setStep(next);
    window.scrollTo({ top: 0 });
  };
  const goToStep = (key: S) => goToIndex(steps.indexOf(key));

  const submit = form.handleSubmit(onSubmit, (errors) => {
    // Shouldn't happen (each step was validated), but if it does, show the step with the error
    const index = steps.findIndex((key) => stepFields[key].some((field) => errors[field]));
    if (index >= 0) goToIndex(index);
  });

  const onContinue = async () => {
    if (!(await form.trigger(stepFields[stepKey], { shouldFocus: true }))) return;
    if (isLastStep) submit();
    else goToIndex(step + 1);
  };

  return (
    <FormProvider {...form}>
      <Card className="flex w-full max-w-2xl flex-col gap-6 sm:p-6">
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-muted" aria-live="polite">
            {t("auth.stepOf", { current: step + 1, total })}
          </p>
          <StepProgress step={step} total={total} />
        </div>
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            onContinue();
          }}
          className="flex flex-col gap-6"
        >
          <div key={stepKey} className="flex animate-popover-in flex-col gap-6">
            <div className="flex flex-col gap-1">
              <h2 className="text-lg font-semibold text-foreground">{t(`${i18nPrefix}.${stepKey}.title` as string)}</h2>
              <p className="text-sm text-muted">{t(`${i18nPrefix}.${stepKey}.subtitle` as string)}</p>
            </div>
            {renderStep(stepKey, goToStep)}
          </div>
          <div className="flex gap-3 border-t border-separator pt-5">
            {step > 0 && (
              <Button variant="secondary" size="lg" onClick={() => goToIndex(step - 1)} disabled={isPending}>
                <ArrowLeft size={18} aria-hidden /> {t("common.back")}
              </Button>
            )}
            <Button type="submit" size="lg" className="ml-auto min-w-40" isLoading={isPending}>
              {isLastStep ? (
                submitLabel
              ) : (
                <>
                  {t("auth.continue")} <ArrowRight size={18} aria-hidden />
                </>
              )}
            </Button>
          </div>
        </form>
      </Card>
    </FormProvider>
  );
}

// Same card, step label, progress, heading, fields and footer as StepForm, so
// the edit pages don't jump when the post they edit arrives
export function StepFormSkeleton({ fields = 3 }: { fields?: number }) {
  return (
    <Card className="flex w-full max-w-2xl flex-col gap-6 sm:p-6" aria-busy>
      <div className="flex flex-col gap-3">
        <Skeleton className="h-5 w-24" />
        <Skeleton className="h-1.5 w-full rounded-full" />
      </div>
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>
      {Array.from({ length: fields }, (_, i) => (
        <FieldSkeleton key={i} />
      ))}
      <div className="flex border-t border-separator pt-5">
        <Skeleton className="ml-auto h-14 w-40 rounded-4xl" />
      </div>
    </Card>
  );
}
