"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight, ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Button, StepProgress, useToast } from "@/components/ui";
import { countryApiNames, signupCompanyTypeToApi } from "@/consts";
import { AuthPage, authLinkClass } from "@/features/auth/components/auth-page";
import { AccountStep } from "@/features/auth/components/signup/account-step";
import { CompanyDetailsStep } from "@/features/auth/components/signup/company-details-step";
import { CompanyTypeStep } from "@/features/auth/components/signup/company-type-step";
import useRegister from "@/features/auth/hooks/useRegister";
import { getApiErrorMessage } from "@/helpers/utils/api-error";
import { SIGNUP_STEP_FIELDS, signupSchema, type SignupInput } from "@/schema/auth.schema";

const STEP_KEYS = ["companyType", "details", "account"] as const;
const TOTAL_STEPS = STEP_KEYS.length;

// Mobile: app/(auth)/signup.tsx. Three steps in one form: company type →
// company details → password. Continue lights up once the step is valid.
export default function SignupPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const router = useRouter();
  const { mutate: register, isPending } = useRegister();
  const [step, setStep] = useState(0);
  const isLastStep = step === TOTAL_STEPS - 1;
  const stepKey = STEP_KEYS[step];

  const form = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    mode: "onTouched",
    defaultValues: { companyName: "", companyRegistrationNumber: "", city: "", street: "", postalCode: "", email: "", password: "", confirmPassword: "", acceptedTerms: false },
  });

  const submit = form.handleSubmit((v) =>
    register(
      // Terms consent isn't in the register API; it stays client-side
      {
        companyName: v.companyName,
        companyType: signupCompanyTypeToApi[v.companyType],
        country: countryApiNames[v.country],
        companyRegistrationNumber: v.companyRegistrationNumber,
        city: v.city,
        streetAddress: v.street,
        ...(v.postalCode ? { postalCode: v.postalCode } : {}),
        businessEmail: v.email,
        password: v.password,
        confirmPassword: v.confirmPassword,
      },
      {
        onSuccess: () => router.push(`/email-verification?email=${encodeURIComponent(v.email)}`),
        onError: (error) => {
          // 409 = email or registration number already taken — both live on step 2
          if (error.status === 409) setStep(1);
          toast.show({ variant: "danger", label: t("auth.signupFailed"), description: getApiErrorMessage(error, t) });
        },
      },
    ),
  );

  // Each step starts at the top, not where the previous one was scrolled to
  useEffect(() => window.scrollTo({ top: 0, behavior: "instant" }), [step]);

  const onContinue = async () => {
    if (!(await form.trigger(SIGNUP_STEP_FIELDS[step], { shouldFocus: true }))) return;
    if (isLastStep) submit();
    else setStep(step + 1);
  };

  return (
    <FormProvider {...form}>
      <AuthPage
        wide
        title={t(`auth.signupSteps.${stepKey}.title`)}
        description={t(`auth.signupSteps.${stepKey}.subtitle`)}
        top={
          <div className="flex flex-col gap-3">
            <div className="flex h-8 items-center justify-between">
              {step > 0 ? (
                <Button variant="ghost" size="xs" onClick={() => setStep(step - 1)}>
                  <ChevronLeft size={16} aria-hidden /> {t("auth.back")}
                </Button>
              ) : (
                <span />
              )}
              <p className="text-sm font-medium text-muted" aria-live="polite">
                {t("auth.stepOf", { current: step + 1, total: TOTAL_STEPS })}
              </p>
            </div>
            <StepProgress step={step} total={TOTAL_STEPS} />
          </div>
        }
        footer={
          step === 0 && (
            <>
              {t("auth.alreadyHaveAnAccount")}{" "}
              <Link href="/login" className={authLinkClass}>
                {t("auth.login")}
              </Link>
            </>
          )
        }
      >
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            onContinue();
          }}
          className="flex flex-col gap-8"
        >
          <div key={stepKey} className="animate-popover-in">
            {step === 0 && <CompanyTypeStep />}
            {step === 1 && <CompanyDetailsStep />}
            {step === 2 && <AccountStep />}
          </div>
          <Button type="submit" size="lg" fullWidth isLoading={isPending}>
            {isLastStep ? (
              t("auth.createAccount")
            ) : (
              <>
                {t("auth.continue")} <ArrowRight size={18} aria-hidden />
              </>
            )}
          </Button>
        </form>
      </AuthPage>
    </FormProvider>
  );
}
