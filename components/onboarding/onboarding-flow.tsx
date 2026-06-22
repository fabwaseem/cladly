"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleNotch,
} from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { Logo } from "@/components/common/logo";
import {
  usePaddle,
  usePaddleCheckoutCompleted,
} from "@/components/billing/paddle-provider";
import { OnboardingPolishStep } from "@/components/onboarding/onboarding-polish-step";
import { OnboardingPricingStep } from "@/components/onboarding/onboarding-pricing-step";
import { ProfileTypeField } from "@/components/dashboard/profile-type-field";
import { ProfessionField } from "@/components/dashboard/profession-field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PaidPlanId } from "@/lib/api/billing-client";
import { startCheckout, confirmCheckout } from "@/lib/api/billing-client";
import type { BillingInterval } from "@/lib/billing/plans";
import { checkUsername } from "@/lib/api/profile-client";
import { useCreateProfile } from "@/lib/hooks/use-profile";
import { type ProfessionId } from "@/lib/professions";
import { type ProfileType } from "@/lib/profile/types";
import { toast } from "@/lib/toast";
import { transitions } from "@/lib/motion";
import { cn } from "@/lib/utils";
import {
  clearStoredPendingUsername,
  readStoredPendingUsername,
  readUsernameParam,
  storePendingUsername,
} from "@/lib/auth/pending-username";
import { createProfileSchema, usernameSchema } from "@/lib/validations/profile";

type Step = 0 | 1 | 2 | 3 | 4;

const stepsWithPricing = [
  "Claim your link",
  "About you",
  "Pick a plan",
  "Polish your page",
  "You're set",
] as const;

const stepsWithoutPricing = [
  "Claim your link",
  "About you",
  "Polish your page",
  "You're set",
] as const;

export function OnboardingFlow({
  defaultName,
  showPricingStep,
}: {
  defaultName: string;
  showPricingStep: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const createProfile = useCreateProfile();
  const { openCheckout } = usePaddle();

  const [step, setStep] = useState<Step>(0);
  const [username, setUsername] = useState("");
  const [displayName, setDisplayName] = useState(defaultName);
  const [profileType, setProfileType] = useState<ProfileType>("personal");
  const [bio, setBio] = useState("");
  const [profession, setProfession] = useState<ProfessionId | "">("");
  const [professionOther, setProfessionOther] = useState("");
  const [profileId, setProfileId] = useState<string | null>(null);
  const [baseSkinId, setBaseSkinId] = useState("skin.base");
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkoutPlan, setCheckoutPlan] = useState<PaidPlanId | null>(null);
  const [billingInterval, setBillingInterval] =
    useState<BillingInterval>("monthly");
  const [pagePolished, setPagePolished] = useState(false);

  useEffect(() => {
    const fromUrl = readUsernameParam(searchParams);
    const fromStorage = readStoredPendingUsername();
    const initial = fromUrl || fromStorage || "";

    if (initial) {
      setUsername(initial);
    }
  }, [searchParams]);

  const stepLabels = showPricingStep ? stepsWithPricing : stepsWithoutPricing;

  function polishStep(): Step {
    return showPricingStep ? 3 : 2;
  }

  function doneStep(): Step {
    return showPricingStep ? 4 : 3;
  }

  function displayStepIndex(current: Step): number {
    return current;
  }

  usePaddleCheckoutCompleted(({ kind }) => {
    setCheckoutPlan(null);
    if (kind === "credit_pack") return;
    void (async () => {
      try {
        await confirmCheckout();
      } catch {
        // Webhook may have already synced.
      }
      setStep(polishStep());
    })();
  });

  async function handleUsernameNext() {
    setError(null);

    const parsed = usernameSchema.safeParse(username);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid username");
      return;
    }

    setChecking(true);
    try {
      const result = await checkUsername(parsed.data);
      if (!result.available) {
        setError(result.reason ?? "That username is taken");
        return;
      }
      setUsername(parsed.data);
      storePendingUsername(parsed.data);
      setStep(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check username");
    } finally {
      setChecking(false);
    }
  }

  async function handleCreate() {
    setError(null);

    const parsed = createProfileSchema.safeParse({
      username,
      displayName,
      profileType,
      bio: bio || undefined,
      profession: profession || undefined,
      professionOther: professionOther || undefined,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your details");
      return;
    }

    try {
      const result = await createProfile.mutateAsync(parsed.data);
      if (result.profile) {
        setProfileId(result.profile.id);
        setBaseSkinId(result.profile.baseSkinId);
        clearStoredPendingUsername();
      }
      toast.success("Your page is ready");
      setStep(showPricingStep ? 2 : polishStep());
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not create your page";
      setError(message);
      toast.error(message);
    }
  }

  async function handleCheckout(plan: PaidPlanId) {
    setCheckoutPlan(plan);
    try {
      const payload = await startCheckout(plan, billingInterval);
      await openCheckout(payload);
      setCheckoutPlan(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Checkout failed");
      setCheckoutPlan(null);
    }
  }

  function finishOnboarding() {
    router.replace("/dashboard");
    router.refresh();
  }

  function handleDoneAction() {
    finishOnboarding();
  }

  const currentDisplayIndex = displayStepIndex(step);
  const polishActive = step === polishStep();
  const doneActive = step === doneStep();

  return (
    <div className="relative flex min-h-dvh flex-col items-center px-6 py-12">
      <div
        className="pointer-events-none absolute inset-0 clad-hero-glow"
        aria-hidden
      />

      <div
        className={cn(
          "relative w-full",
          step === 2 && showPricingStep ? "max-w-4xl" : "max-w-md",
        )}
      >
        <div className="mb-10 flex justify-center">
          <Logo size="md" />
        </div>

        <div className="mb-8 flex items-center justify-center gap-2">
          {stepLabels.map((label, index) => (
            <div key={label} className="flex items-center gap-2">
              <div
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full font-mono text-xs font-bold transition-colors",
                  index < currentDisplayIndex
                    ? "bg-clad-success text-white"
                    : index === currentDisplayIndex
                      ? "bg-clad-accent text-white"
                      : "border border-clad-border bg-clad-surface text-clad-ink-muted",
                )}
              >
                {index < currentDisplayIndex ? (
                  <Check className="h-3.5 w-3.5" weight="bold" />
                ) : (
                  index + 1
                )}
              </div>
              {index < stepLabels.length - 1 ? (
                <div
                  className={cn(
                    "h-px w-8 transition-colors",
                    index < currentDisplayIndex
                      ? "bg-clad-success"
                      : "bg-clad-border",
                  )}
                />
              ) : null}
            </div>
          ))}
        </div>

        <div className="rounded-clad-xl border border-clad-border bg-clad-surface p-8 shadow-[0_24px_80px_var(--clad-shadow-layer)]">
          <AnimatePresence mode="wait">
            {step === 0 ? (
              <motion.div
                key="step-username"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={transitions.subtle}
              >
                <h1 className="font-display text-2xl font-bold tracking-tight text-clad-ink">
                  Claim your link
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-clad-ink-muted">
                  This is the link you&apos;ll paste in every bio. You can
                  change it later in settings.
                </p>

                <div className="mt-6 space-y-4">
                  <ProfileTypeField
                    value={profileType}
                    onChange={setProfileType}
                    disabled={checking}
                  />

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-clad-ink">
                      Username
                    </label>
                    <div className="flex overflow-hidden rounded-clad-md border border-clad-border-strong bg-clad-surface focus-within:border-clad-accent">
                      <span className="flex items-center border-r border-clad-border bg-clad-surface-2 px-4 font-mono text-sm text-clad-ink-muted">
                        cladly.bio/
                      </span>
                      <Input
                        value={username}
                        onChange={(event) =>
                          setUsername(event.target.value.toLowerCase().trim())
                        }
                        onKeyDown={(event) => {
                          if (event.key === "Enter") handleUsernameNext();
                        }}
                        placeholder="yourname"
                        autoFocus
                        className="border-0 font-mono focus-visible:ring-0"
                      />
                    </div>
                  </div>
                </div>

                {error ? (
                  <p className="mt-3 text-sm text-clad-error">{error}</p>
                ) : null}

                <Button
                  className="mt-6 w-full"
                  onClick={handleUsernameNext}
                  disabled={checking || username.length === 0}
                >
                  {checking ? (
                    <CircleNotch className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      Continue
                      <ArrowRight className="h-4 w-4" weight="bold" />
                    </>
                  )}
                </Button>
              </motion.div>
            ) : null}

            {step === 1 ? (
              <motion.div
                key="step-details"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={transitions.subtle}
              >
                <h1 className="font-display text-2xl font-bold tracking-tight text-clad-ink">
                  About you
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-clad-ink-muted">
                  Shown at the top of{" "}
                  <span className="font-mono text-clad-accent">
                    cladly.bio/{username}
                  </span>
                </p>

                <div className="mt-6 space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-clad-ink">
                      Display name
                    </label>
                    <Input
                      value={displayName}
                      onChange={(event) => setDisplayName(event.target.value)}
                      placeholder="Alex Rivera"
                      autoFocus
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-clad-ink">
                      Bio{" "}
                      <span className="text-clad-ink-muted">(optional)</span>
                    </label>
                    <textarea
                      value={bio}
                      onChange={(event) => setBio(event.target.value)}
                      maxLength={180}
                      placeholder="Product designer building calm digital experiences."
                      className="flex min-h-24 w-full rounded-clad-md border border-clad-border-strong bg-clad-surface px-4 py-3 text-sm text-clad-ink transition-colors placeholder:text-clad-ink-muted focus-visible:border-clad-accent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-clad-accent/15"
                    />
                    <p className="text-right font-mono text-[11px] text-clad-ink-muted">
                      {bio.length}/180
                    </p>
                  </div>
                  <ProfessionField
                    profession={profession}
                    professionOther={professionOther}
                    onProfessionChange={setProfession}
                    onProfessionOtherChange={setProfessionOther}
                    disabled={createProfile.isPending}
                    optional
                  />
                </div>

                {error ? (
                  <p className="mt-3 text-sm text-clad-error">{error}</p>
                ) : null}

                <div className="mt-6 flex gap-3">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setError(null);
                      setStep(0);
                    }}
                  >
                    <ArrowLeft className="h-4 w-4" weight="bold" />
                    Back
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={handleCreate}
                    disabled={
                      createProfile.isPending || displayName.trim().length < 2
                    }
                  >
                    {createProfile.isPending ? (
                      <CircleNotch className="h-4 w-4 animate-spin" />
                    ) : (
                      "Create my page"
                    )}
                  </Button>
                </div>
              </motion.div>
            ) : null}

            {step === 2 && showPricingStep ? (
              <motion.div
                key="step-pricing"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={transitions.subtle}
              >
                <OnboardingPricingStep
                  billingInterval={billingInterval}
                  checkoutPlan={checkoutPlan}
                  onIntervalChange={setBillingInterval}
                  onSelectPlan={(plan) => void handleCheckout(plan)}
                  onContinueFree={() => setStep(polishStep())}
                />
              </motion.div>
            ) : null}

            {polishActive && profileId ? (
              <motion.div
                key="step-polish"
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={transitions.subtle}
              >
                <OnboardingPolishStep
                  profileId={profileId}
                  baseSkinId={baseSkinId}
                  displayName={displayName}
                  bio={bio}
                  profession={profession}
                  professionOther={professionOther}
                  profileType={profileType}
                  onComplete={() => {
                    setPagePolished(true);
                    setStep(doneStep());
                  }}
                  onSkip={() => setStep(doneStep())}
                />
              </motion.div>
            ) : null}

            {doneActive ? (
              <motion.div
                key="step-done"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={transitions.smooth}
                className="text-center"
              >
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-clad-success/15 text-clad-success">
                  <Check className="h-7 w-7" weight="bold" />
                </div>

                <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-clad-ink">
                  You&apos;re live
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-clad-ink-muted">
                  Your page is published. Share it at{" "}
                  <a
                    href={`/${username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono font-medium text-clad-accent hover:underline"
                  >
                    cladly.bio/{username}
                  </a>
                </p>

                {pagePolished ? (
                  <Button className="mt-8 w-full" onClick={handleDoneAction}>
                    Continue to my page
                    <ArrowRight className="h-4 w-4" weight="bold" />
                  </Button>
                ) : (
                  <Button className="mt-8 w-full" onClick={handleDoneAction}>
                    Customize your page
                    <ArrowRight className="h-4 w-4" weight="bold" />
                  </Button>
                )}
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>

        <p className="mt-8 text-center font-display text-sm font-semibold tracking-wide text-clad-ink-muted">
          Your link, your way.
        </p>
      </div>
    </div>
  );
}
