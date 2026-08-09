"use client";

import { Check, LinkSimple, Plus, X } from "@phosphor-icons/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { PhonePreview } from "@/components/dashboard/phone-preview";
import { PlatformIcon } from "@/components/icons/platform-icon";
import { OnboardingAvatarPicker } from "@/components/onboarding/onboarding-avatar-picker";
import { OnboardingConfetti } from "@/components/onboarding/onboarding-confetti";
import { OnboardingSkinPreview } from "@/components/onboarding/onboarding-skin-preview";
import {
  OnboardingContinueButton,
  OnboardingShell,
} from "@/components/onboarding/onboarding-shell";
import type { ProfileDto } from "@/lib/api/types";
import {
  createBlock,
  fetchProfile,
  updateProfile,
} from "@/lib/api/profile-client";
import { replaceProfileImage } from "@/lib/api/upload-client";
import {
  clearStoredPendingUsername,
  normalizePendingUsername,
  parsePendingUsername,
  readStoredPendingUsername,
  readUsernameParam,
  storePendingUsername,
} from "@/lib/auth/pending-username";
import { useCreateProfile } from "@/lib/hooks/use-profile";
import {
  buildOnboardingBlocks,
  platformLabel,
} from "@/lib/onboarding/build-blocks";
import {
  hasOnboardingLinkErrors,
  validateOnboardingAdditionalLinks,
  validateOnboardingPlatformHandles,
} from "@/lib/onboarding/validate-links";
import {
  INITIAL_ADDITIONAL_LINK_COUNT,
  MAX_ONBOARDING_ADDITIONAL_LINKS,
  MAX_ONBOARDING_PLATFORMS,
  ONBOARDING_PLATFORM_IDS,
  ONBOARDING_SKIN_IDS,
  ONBOARDING_STEPS,
  type OnboardingStepId,
} from "@/lib/onboarding/constants";
import { getPlatform, type PlatformId } from "@/lib/links/platforms";
import { getSkinMeta } from "@/lib/skins/registry";
import {
  defaultDisplayNameFromUsername,
  usernameSchema,
} from "@/lib/validations/profile";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";

// type Intent = "create" | "explore";

const STEP_COPY: Record<
  Exclude<OnboardingStepId, "success">,
  { title: string; description: string }
> = {
  // intent: {
  //   title: "I'm on Cladly to…",
  //   description: "",
  // },
  username: {
    title: "Claim your link",
    description: "Pick the handle your page will live on. You can change it later.",
  },
  skin: {
    title: "Select a theme",
    description:
      "Pick the style that feels right — you can add your content later.",
  },
  platforms: {
    title: "Which platforms are you on?",
    description: "Pick up to five to get started. You can update at any time.",
  },
  links: {
    title: "Add your links",
    description:
      "Complete the fields below to add your content to your new page.",
  },
  profile: {
    title: "Add profile details",
    description: "Add your profile image, name, and bio.",
  },
};

export function OnboardingFlow({ defaultName }: { defaultName: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const createProfile = useCreateProfile();

  // Available during SSR, so the flow renders the right step on first paint.
  const usernameFromUrl = parsePendingUsername(readUsernameParam(searchParams));

  const [stepIndex, setStepIndex] = useState(() =>
    usernameFromUrl ? ONBOARDING_STEPS.indexOf("skin") : 0,
  );
  const [username, setUsername] = useState(usernameFromUrl ?? "");
  const [usernameDraft, setUsernameDraft] = useState(usernameFromUrl ?? "");
  const [usernameError, setUsernameError] = useState<string | null>(null);
  const [usernameSuggestions, setUsernameSuggestions] = useState<string[]>([]);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const resolvedInitialUsername = useRef(false);
  // const [intent, setIntent] = useState<Intent | null>(null);
  const [skinId, setSkinId] = useState("skin.base");
  const [selectedPlatforms, setSelectedPlatforms] = useState<PlatformId[]>([]);
  const [platformHandles, setPlatformHandles] = useState<
    Partial<Record<PlatformId, string>>
  >({});
  const [additionalLinks, setAdditionalLinks] = useState<string[]>(
    Array.from({ length: INITIAL_ADDITIONAL_LINK_COUNT }, () => ""),
  );
  const [displayName, setDisplayName] = useState(
    defaultName ||
      (usernameFromUrl ? defaultDisplayNameFromUsername(usernameFromUrl) : ""),
  );
  const [bio, setBio] = useState("");
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarBlob, setAvatarBlob] = useState<Blob | null>(null);
  const [createdProfile, setCreatedProfile] = useState<ProfileDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [platformLinkErrors, setPlatformLinkErrors] = useState<
    Partial<Record<PlatformId, string>>
  >({});
  const [additionalLinkErrors, setAdditionalLinkErrors] = useState<
    (string | undefined)[]
  >([]);
  const [submitting, setSubmitting] = useState(false);

  const step = ONBOARDING_STEPS[stepIndex];

  // Fall back to the username stashed during signup when it is not in the URL
  // (the Google round-trip). If neither source has one the flow simply opens on
  // its own username step — it must never bounce back to /signup, because the
  // proxy sends authenticated users from /signup to onboarding again and that
  // ping-pongs forever against the dashboard's "no profile" redirect.
  useEffect(() => {
    if (resolvedInitialUsername.current) return;
    resolvedInitialUsername.current = true;

    if (usernameFromUrl) return;

    const stored = readStoredPendingUsername();
    if (!stored) return;

    setUsername(stored);
    setUsernameDraft(stored);
    if (!defaultName) {
      setDisplayName(defaultDisplayNameFromUsername(stored));
    }
    setStepIndex(ONBOARDING_STEPS.indexOf("skin"));
  }, [defaultName, usernameFromUrl]);

  const progress = useMemo(() => {
    if (step === "success") return 100;
    return ((stepIndex + 1) / (ONBOARDING_STEPS.length - 1)) * 100;
  }, [step, stepIndex]);

  function goToStep(index: number) {
    setError(null);
    setStepIndex(index);
  }

  function validateLinksStep(): boolean {
    const nextPlatformErrors = validateOnboardingPlatformHandles(
      selectedPlatforms,
      platformHandles,
    );
    const nextAdditionalErrors =
      validateOnboardingAdditionalLinks(additionalLinks);

    setPlatformLinkErrors(nextPlatformErrors);
    setAdditionalLinkErrors(nextAdditionalErrors);

    return !hasOnboardingLinkErrors(nextPlatformErrors, nextAdditionalErrors);
  }

  function goToStepById(id: OnboardingStepId) {
    const index = ONBOARDING_STEPS.indexOf(id);
    if (index >= 0) goToStep(index);
  }

  function goBack() {
    if (stepIndex <= 0) return;

    if (step === "profile" && selectedPlatforms.length === 0) {
      goToStepById("platforms");
      return;
    }

    goToStep(stepIndex - 1);
  }

  async function confirmUsername() {
    if (checkingUsername) return;

    const parsed = usernameSchema.safeParse(usernameDraft);

    if (!parsed.success) {
      setUsernameError(
        parsed.error.issues[0]?.message ?? "Pick a valid username",
      );
      return;
    }

    const candidate = parsed.data;

    setUsernameError(null);
    setUsernameSuggestions([]);
    setCheckingUsername(true);

    try {
      const response = await fetch("/api/auth/check-signup-username", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: candidate }),
      });

      const result = (await response.json()) as {
        available: boolean;
        reason: string | null;
        suggestions?: string[];
      };

      if (!result.available) {
        setUsernameError(result.reason ?? "That username is already taken");
        setUsernameSuggestions(result.suggestions ?? []);
        return;
      }

      setUsername(candidate);
      storePendingUsername(candidate);
      if (!displayName.trim()) {
        setDisplayName(defaultDisplayNameFromUsername(candidate));
      }
      goToStepById("skin");
    } catch (err) {
      setUsernameError(
        err instanceof Error ? err.message : "Could not check that username",
      );
    } finally {
      setCheckingUsername(false);
    }
  }

  function goNext() {
    // if (step === "intent") {
    //   if (intent === "explore") {
    //     clearStoredPendingUsername();
    //     router.push("/");
    //     return;
    //   }
    //   if (!intent) return;
    //   goToStepById("skin");
    //   return;
    // }

    if (step === "username") {
      void confirmUsername();
      return;
    }

    if (step === "skin") {
      goToStepById("platforms");
      return;
    }

    if (step === "platforms") {
      if (selectedPlatforms.length === 0) {
        goToStepById("profile");
      } else {
        goToStepById("links");
      }
      return;
    }

    if (step === "links") {
      if (!validateLinksStep()) return;
      goToStepById("profile");
    }
  }

  function handleSkip() {
    // The username is required, so this step is never skippable.
    if (step === "username") return;

    // if (step === "intent") {
    //   setIntent("create");
    //   goToStepById("skin");
    //   return;
    // }

    if (step === "skin") {
      setSkinId("skin.base");
      goToStepById("platforms");
      return;
    }

    if (step === "platforms") {
      setSelectedPlatforms([]);
      setPlatformHandles({});
      goToStepById("profile");
      return;
    }

    if (step === "links") {
      if (!validateLinksStep()) return;
      goToStepById("profile");
      return;
    }

    if (step === "profile") {
      void handleCreateProfile();
    }
  }

  function togglePlatform(platform: PlatformId) {
    setSelectedPlatforms((current) => {
      if (current.includes(platform)) {
        return current.filter((item) => item !== platform);
      }
      if (current.length >= MAX_ONBOARDING_PLATFORMS) {
        toast.error(`Pick up to ${MAX_ONBOARDING_PLATFORMS} platforms`);
        return current;
      }
      return [...current, platform];
    });
  }

  function removeSelectedPlatform(platform: PlatformId) {
    setSelectedPlatforms((current) =>
      current.filter((item) => item !== platform),
    );
    setPlatformHandles((current) => {
      const next = { ...current };
      delete next[platform];
      return next;
    });
    setPlatformLinkErrors((current) => {
      const next = { ...current };
      delete next[platform];
      return next;
    });
  }

  function addAdditionalLink() {
    setAdditionalLinks((current) => {
      if (current.length >= MAX_ONBOARDING_ADDITIONAL_LINKS) {
        toast.error(`Add up to ${MAX_ONBOARDING_ADDITIONAL_LINKS} links`);
        return current;
      }
      return [...current, ""];
    });
  }

  function removeAdditionalLink(index: number) {
    setAdditionalLinks((current) => {
      if (current.length <= 1) return [""];
      return current.filter((_, itemIndex) => itemIndex !== index);
    });
    setAdditionalLinkErrors((current) => {
      if (current.length <= 1) return [];
      return current.filter((_, itemIndex) => itemIndex !== index);
    });
  }

  async function handleCreateProfile() {
    if (!username) {
      goToStepById("username");
      return;
    }

    const name = displayName.trim();
    if (name.length < 2) {
      setError("Add a display name");
      return;
    }

    if (!validateLinksStep()) {
      goToStepById("links");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const result = await createProfile.mutateAsync({
        username,
        displayName: name,
        profileType: "personal",
        bio: bio.trim() || undefined,
        profession: null,
        professionOther: null,
        skinId,
        published: true,
      });

      const profile = result.profile;
      if (!profile) {
        throw new Error("Could not create your page");
      }

      const blocks = buildOnboardingBlocks({
        platformHandles,
        additionalLinks,
      });

      for (const block of blocks) {
        await createBlock(profile.id, block);
      }

      if (avatarBlob) {
        const upload = await replaceProfileImage({
          profileId: profile.id,
          context: "avatar",
          file: avatarBlob,
          originalFilename:
            avatarBlob.type === "image/png" ? "avatar.png" : "avatar.jpg",
        });
        await updateProfile(profile.id, { avatarUrl: upload.url });
      }

      clearStoredPendingUsername();

      const fresh = await fetchProfile();
      setCreatedProfile(fresh.profile ?? profile);
      goToStepById("success");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not create your page";
      toast.error(message);

      // The username was claimed between signup and now — the profile step has
      // no field for it, so send them back rather than leaving a dead end.
      if (message.toLowerCase().includes("username")) {
        setUsernameError(message);
        goToStepById("username");
        return;
      }

      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  const canContinue =
    step === "username"
      ? Boolean(parsePendingUsername(usernameDraft))
      : step === "skin"
        ? Boolean(skinId)
        : step === "platforms"
          ? selectedPlatforms.length > 0
          : step === "links"
            ? true
            : step === "profile"
              ? displayName.trim().length >= 2
              : false;

  const copy =
    step !== "success"
      ? STEP_COPY[step]
      : { title: "Looking good!", description: "" };

  return (
    <>
      <OnboardingConfetti
        active={step === "success" && createdProfile !== null}
      />

      <OnboardingShell
        stepKey={step}
        progress={progress}
        showBack={stepIndex > 0 && step !== "success"}
        showSkip={step !== "success" && step !== "username"}
        onBack={goBack}
        onSkip={handleSkip}
        wide={step === "skin" || step === "platforms"}
        success={step === "success"}
        footer={
          step !== "success" ? (
            <OnboardingContinueButton
              disabled={!canContinue && step !== "links" && step !== "profile"}
              loading={submitting || checkingUsername}
              onClick={() => {
                if (step === "profile") {
                  void handleCreateProfile();
                } else {
                  goNext();
                }
              }}
            >
              {step === "skin" ? "Start with this skin" : "Continue"}
            </OnboardingContinueButton>
          ) : createdProfile ? (
            <OnboardingContinueButton
              className="onboarding__continue--success"
              onClick={() => {
                router.replace("/dashboard");
                router.refresh();
              }}
            >
              Continue building your page
            </OnboardingContinueButton>
          ) : null
        }
      >
        {step !== "success" ? (
          <>
            <h1 className="onboarding__title">{copy.title}</h1>
            {copy.description ? (
              <p className="onboarding__description">{copy.description}</p>
            ) : null}
          </>
        ) : null}

        <div className="onboarding__content">
          {/* {step === "intent" ? (
            <div className="onboarding-intent">
              <button
                type="button"
                className={cn(
                  "onboarding-intent__card",
                  intent === "explore" && "onboarding-intent__card--active",
                )}
                onClick={() => setIntent("explore")}
              >
                <span className="onboarding-intent__label">Explore creators on Cladly</span>
                <span
                  className="onboarding-intent__art"
                  style={{ background: "linear-gradient(135deg, #ff6b6b, #5b4fe8)" }}
                  aria-hidden
                />
              </button>
              <button
                type="button"
                className={cn(
                  "onboarding-intent__card",
                  intent === "create" && "onboarding-intent__card--active",
                )}
                onClick={() => setIntent("create")}
              >
                <span className="onboarding-intent__label">Create a Cladly</span>
                <span
                  className="onboarding-intent__art"
                  style={{ background: "linear-gradient(135deg, #c4f542, #ec4899)" }}
                  aria-hidden
                />
              </button>
            </div>
          ) : null} */}

          {step === "username" ? (
            <div className="onboarding-username">
              <div className="onboarding-profile__field">
                <label
                  className="onboarding-profile__label"
                  htmlFor="onboarding-username"
                >
                  Your Cladly link
                </label>
                <div
                  className={cn(
                    "onboarding-username__shell",
                    usernameError && "onboarding-username__shell--error",
                  )}
                >
                  <span className="onboarding-username__prefix">
                    cladly.bio/
                  </span>
                  <input
                    id="onboarding-username"
                    className="onboarding-username__input"
                    placeholder="yourname"
                    autoComplete="username"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    autoFocus
                    value={usernameDraft}
                    aria-invalid={Boolean(usernameError)}
                    onChange={(event) => {
                      setUsernameDraft(
                        normalizePendingUsername(event.target.value),
                      );
                      setUsernameError(null);
                      setUsernameSuggestions([]);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        void confirmUsername();
                      }
                    }}
                  />
                </div>
                {usernameError ? (
                  <p className="onboarding-links__error" role="alert">
                    {usernameError}
                  </p>
                ) : null}
                {usernameSuggestions.length > 0 ? (
                  <div className="onboarding-username__suggestions">
                    {usernameSuggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        className="onboarding-username__suggestion"
                        onClick={() => {
                          setUsernameDraft(suggestion);
                          setUsernameError(null);
                          setUsernameSuggestions([]);
                        }}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          {step === "skin" ? (
            <div className="onboarding-skins">
              {ONBOARDING_SKIN_IDS.map((id) => {
                const meta = getSkinMeta(id);
                const active = skinId === id;

                return (
                  <button
                    key={id}
                    type="button"
                    className={cn(
                      "onboarding-skin",
                      active && "onboarding-skin--active",
                    )}
                    onClick={() => setSkinId(id)}
                    aria-pressed={active}
                    aria-label={meta.name}
                  >
                    <div className="onboarding-skin__phone-wrap">
                      {active ? (
                        <span className="onboarding-skin__check" aria-hidden>
                          <Check weight="bold" />
                        </span>
                      ) : null}
                      <OnboardingSkinPreview skinId={id} />
                    </div>
                    <span className="onboarding-skin__label">{meta.name}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {step === "platforms" ? (
            <div className="onboarding-platforms">
              {ONBOARDING_PLATFORM_IDS.map((platform) => {
                const active = selectedPlatforms.includes(platform);

                return (
                  <button
                    key={platform}
                    type="button"
                    className={cn(
                      "onboarding-platform",
                      active && "onboarding-platform--active",
                    )}
                    onClick={() => togglePlatform(platform)}
                    aria-pressed={active}
                  >
                    <span className="onboarding-platform__icon">
                      <PlatformIcon platform={platform} className="h-6 w-6" />
                    </span>
                    <span className="onboarding-platform__name">
                      {platformLabel(platform)}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {step === "links" ? (
            <div>
              {selectedPlatforms.length > 0 ? (
                <div className="onboarding-links__section">
                  <h2 className="onboarding-links__heading">Your selections</h2>
                  {selectedPlatforms.map((platform) => (
                    <div key={platform} className="onboarding-links__field">
                      <div className="onboarding-links__row">
                        <div className="onboarding-links__icon">
                          <PlatformIcon
                            platform={platform}
                            className="h-5 w-5"
                          />
                        </div>
                        <input
                          className={cn(
                            "onboarding-links__input",
                            platformLinkErrors[platform] &&
                              "onboarding-links__input--error",
                          )}
                          placeholder={getPlatform(platform).placeholder}
                          value={platformHandles[platform] ?? ""}
                          aria-invalid={Boolean(platformLinkErrors[platform])}
                          onChange={(event) => {
                            setPlatformHandles((current) => ({
                              ...current,
                              [platform]: event.target.value.replace(/^@/, ""),
                            }));
                            if (platformLinkErrors[platform]) {
                              setPlatformLinkErrors((current) => {
                                const next = { ...current };
                                delete next[platform];
                                return next;
                              });
                            }
                          }}
                        />
                        <button
                          type="button"
                          className="onboarding-links__action"
                          aria-label={`Remove ${platformLabel(platform)}`}
                          onClick={() => removeSelectedPlatform(platform)}
                        >
                          <X className="h-4 w-4" weight="bold" />
                        </button>
                      </div>
                      {platformLinkErrors[platform] ? (
                        <p className="onboarding-links__error">
                          {platformLinkErrors[platform]}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
              ) : null}

              <div className="onboarding-links__section">
                <h2 className="onboarding-links__heading">Additional links</h2>
                {additionalLinks.map((link, index) => (
                  <div key={index} className="onboarding-links__field">
                    <div className="onboarding-links__row">
                      <div className="onboarding-links__icon">
                        <LinkSimple className="h-5 w-5 text-clad-ink-muted" />
                      </div>
                      <input
                        className={cn(
                          "onboarding-links__input",
                          additionalLinkErrors[index] &&
                            "onboarding-links__input--error",
                        )}
                        placeholder="url"
                        value={link}
                        aria-invalid={Boolean(additionalLinkErrors[index])}
                        onChange={(event) => {
                          setAdditionalLinks((current) => {
                            const next = [...current];
                            next[index] = event.target.value;
                            return next;
                          });
                          if (additionalLinkErrors[index]) {
                            setAdditionalLinkErrors((current) => {
                              const next = [...current];
                              next[index] = undefined;
                              return next;
                            });
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="onboarding-links__action"
                        aria-label="Remove link"
                        disabled={additionalLinks.length <= 1}
                        onClick={() => removeAdditionalLink(index)}
                      >
                        <X className="h-4 w-4" weight="bold" />
                      </button>
                    </div>
                    {additionalLinkErrors[index] ? (
                      <p className="onboarding-links__error">
                        {additionalLinkErrors[index]}
                      </p>
                    ) : null}
                  </div>
                ))}
                {additionalLinks.length < MAX_ONBOARDING_ADDITIONAL_LINKS ? (
                  <button
                    type="button"
                    className="onboarding-links__add"
                    onClick={addAdditionalLink}
                  >
                    <Plus className="h-4 w-4" weight="bold" />
                    Add another link
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          {step === "profile" ? (
            <div>
              <OnboardingAvatarPicker
                displayName={displayName}
                previewUrl={avatarPreview}
                onPreviewChange={setAvatarPreview}
                onBlobChange={setAvatarBlob}
              />

              <div className="onboarding-profile__field">
                <label
                  className="onboarding-profile__label"
                  htmlFor="onboarding-name"
                >
                  Display name
                </label>
                <input
                  id="onboarding-name"
                  className="onboarding-profile__input"
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  autoFocus
                />
              </div>

              <div className="onboarding-profile__field">
                <label
                  className="onboarding-profile__label"
                  htmlFor="onboarding-bio"
                >
                  Bio
                </label>
                <textarea
                  id="onboarding-bio"
                  className="onboarding-profile__textarea"
                  value={bio}
                  maxLength={180}
                  onChange={(event) => setBio(event.target.value)}
                />
                <p className="onboarding-profile__counter">{bio.length}/180</p>
              </div>

              {error ? <p className="auth-split-form__error">{error}</p> : null}
            </div>
          ) : null}

          {step === "success" && createdProfile ? (
            <>
              <h1 className="onboarding__title">Looking good!</h1>
              <p className="onboarding__description">
                Your page is off to a great start. Continue building to make it
                even better.
              </p>
              <div className="onboarding-success__phone">
                <PhonePreview profile={createdProfile} />
              </div>
            </>
          ) : null}
        </div>
      </OnboardingShell>
    </>
  );
}
