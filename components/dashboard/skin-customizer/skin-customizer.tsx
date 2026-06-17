"use client";

import {
  ArrowCounterClockwise,
  ArrowSquareOut,
  CircleNotch,
  FilePlus,
  FloppyDisk,
} from "@phosphor-icons/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BackgroundControls } from "@/components/dashboard/skin-customizer/background-controls";
import { ColorControls } from "@/components/dashboard/skin-customizer/color-controls";
import { colorOverrideValuesEqual } from "@/components/dashboard/color-picker";
import { CustomControls } from "@/components/dashboard/skin-customizer/custom-controls";
import {
  CustomizerTabNav,
  type CustomizerTabId,
} from "@/components/dashboard/skin-customizer/customizer-tab-nav";
import { LayoutControls } from "@/components/dashboard/skin-customizer/layout-controls";
import { FontSelect } from "@/components/dashboard/font-select";
import { usePlanGate } from "@/components/dashboard/plan-provider";
import type { ProfileDto } from "@/lib/api/types";
import { PROFILE_QUERY_KEY } from "@/lib/hooks/use-profile";
import type { ProfileFontId } from "@/lib/fonts/profile-font-meta";
import { resolveCustomizerTab } from "@/lib/dashboard/mylink-tabs";
import { usePlan } from "@/lib/hooks/use-plan";
import {
  fontIdFromTypographyStack,
  TYPOGRAPHY_FONT_ROLES,
  typographyStackFromFontId,
  type TypographyFontRole,
} from "@/lib/skins/typography-fonts";
import { isCustomSkinId } from "@/lib/skins/custom-skin-id";
import { getSkinTokens } from "@/lib/skins/definitions";
import { skinHasCustomFields } from "@/lib/skins/skin-custom-config";
import { buildDraftPreviewUrl } from "@/lib/skins/draft-url";
import { loadGoogleFont } from "@/lib/skins/font-loader";
import { postSkinTokenPreview } from "@/lib/skins/hooks/use-skin-token-preview";
import { draftCustomizationFromProfile } from "@/lib/skins/resolve-profile-skin";
import {
  resolveTokens,
  skinShellBackgroundStyle,
  tokensToCladBridge,
} from "@/lib/skins/resolve-tokens";
import type {
  SkinBackgroundTokens,
  SkinColorTokens,
  SkinCustomizationDto,
  SkinLayoutTokens,
  UserSkinCustomization,
} from "@/lib/skins/tokens";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";

type SkinCustomizerProps = {
  profile: ProfileDto;
  onCustomizationChange?: (customization: SkinCustomizationDto | null) => void;
  /** When true, renders without top margin (inside Customize tab). */
  embedded?: boolean;
};

type TabId = CustomizerTabId;

export function SkinCustomizer({
  profile,
  onCustomizationChange,
  embedded = false,
}: SkinCustomizerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const customizerTabParam = searchParams.get("customizer");
  const queryClient = useQueryClient();
  const baseSkinId = profile.baseSkinId;
  const defaults = getSkinTokens(baseSkinId);
  const editingCustom = isCustomSkinId(profile.skinId);
  const showSkinTab = skinHasCustomFields(baseSkinId);
  const { canUse } = usePlan();
  const { requireFeature } = usePlanGate();
  const canSave = canUse("customSkinPreset");

  const tab = useMemo(
    () => resolveCustomizerTab(customizerTabParam, showSkinTab),
    [customizerTabParam, showSkinTab],
  );

  const setCustomizerTab = useCallback(
    (next: TabId) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set("tab", "customize");
      params.set("customizer", next);
      router.replace(`/dashboard?${params.toString()}`, { scroll: false });
    },
    [router, searchParams],
  );

  const [draft, setDraft] = useState<UserSkinCustomization>(() =>
    draftCustomizationFromProfile(profile),
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (customizerTabParam === tab) return;
    if (tab === "colors" && customizerTabParam === null) return;

    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "customize");
    params.set("customizer", tab);
    router.replace(`/dashboard?${params.toString()}`, { scroll: false });
  }, [customizerTabParam, tab, router, searchParams]);

  useEffect(() => {
    setDraft(draftCustomizationFromProfile(profile));
  }, [profile.skinCustomization, profile.skinId, profile.baseSkinId]);

  const merged = useMemo(
    () => resolveTokens(defaults, draft),
    [defaults, draft],
  );

  const pushPreview = useCallback(
    (nextDraft: UserSkinCustomization) => {
      const resolved = resolveTokens(defaults, nextDraft);
      postSkinTokenPreview(
        window,
        tokensToCladBridge(resolved),
        resolved.layout,
        skinShellBackgroundStyle(resolved),
      );

      loadGoogleFont(resolved.typography.fontDisplay);
      loadGoogleFont(resolved.typography.fontBody);
    },
    [defaults],
  );

  const updateDraft = useCallback((patch: UserSkinCustomization) => {
    setDraft((prev) => ({
      colors: { ...prev.colors, ...patch.colors },
      typography: { ...prev.typography, ...patch.typography },
      layout: { ...prev.layout, ...patch.layout },
      background: { ...prev.background, ...patch.background },
      custom: { ...prev.custom, ...patch.custom },
    }));
  }, []);

  const setLayoutValue = useCallback(
    <K extends keyof SkinLayoutTokens>(key: K, value: SkinLayoutTokens[K]) => {
      updateDraft({ layout: { [key]: value } });
    },
    [updateDraft],
  );

  const setTypographyFont = useCallback(
    (key: TypographyFontRole, fontId: ProfileFontId) => {
      const stack = typographyStackFromFontId(fontId);
      updateDraft({ typography: { [key]: stack } });
      loadGoogleFont(stack);
    },
    [updateDraft],
  );

  const setBackgroundValue = useCallback(
    <K extends keyof SkinBackgroundTokens>(
      key: K,
      value: SkinBackgroundTokens[K],
    ) => {
      updateDraft({ background: { [key]: value } });
    },
    [updateDraft],
  );

  const setBackgroundPatch = useCallback(
    (patch: Partial<SkinBackgroundTokens>) => {
      updateDraft({ background: patch });
    },
    [updateDraft],
  );

  function typographyFontId(key: TypographyFontRole): ProfileFontId {
    const draftStack = draft.typography?.[key];
    const mergedStack = merged.typography[key];
    return fontIdFromTypographyStack(draftStack ?? mergedStack);
  }

  const setColorOverride = useCallback(
    (key: keyof SkinColorTokens, value: string | null) => {
      setDraft((prev) => {
        const current = prev.colors?.[key] ?? null;
        if (colorOverrideValuesEqual(current, value)) {
          return prev;
        }

        const nextColors = { ...(prev.colors ?? {}) };
        if (value === null) {
          delete nextColors[key];
        } else {
          nextColors[key] = value;
        }

        const hasColors = Object.keys(nextColors).length > 0;
        return {
          ...prev,
          colors: hasColors ? nextColors : undefined,
        };
      });
    },
    [],
  );

  const setCustomOverride = useCallback((key: string, value: string | null) => {
    setDraft((prev) => {
      const current = prev.custom?.[key] ?? null;
      if (colorOverrideValuesEqual(current, value)) {
        return prev;
      }

      const nextCustom = { ...(prev.custom ?? {}) };
      if (value === null || value === "") {
        delete nextCustom[key];
      } else {
        nextCustom[key] = value;
      }

      const hasCustom = Object.keys(nextCustom).length > 0;
      return {
        ...prev,
        custom: hasCustom ? nextCustom : undefined,
      };
    });
  }, []);

  useEffect(() => {
    pushPreview(draft);
    const hasCustomization = Boolean(
      draft.colors ||
      draft.typography ||
      draft.layout ||
      draft.background ||
      draft.custom,
    );
    if (!hasCustomization) {
      onCustomizationChange?.(null);
      return;
    }

    onCustomizationChange?.({
      id: profile.skinCustomization?.id ?? "draft",
      baseSkinId,
      name: profile.skinCustomization?.name ?? "Draft",
      colors: draft.colors,
      typography: draft.typography,
      layout: draft.layout,
      background: draft.background,
      custom: draft.custom,
    });
  }, [
    draft,
    pushPreview,
    onCustomizationChange,
    baseSkinId,
    profile.skinCustomization?.id,
    profile.skinCustomization?.name,
  ]);

  async function persistCustomSkin(mode: "create" | "update") {
    setSaving(true);
    try {
      const response = await fetch("/api/skins/customize", {
        method: mode === "update" ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "update" && profile.skinCustomization
            ? {
                profileId: profile.id,
                customizationId: profile.skinCustomization.id,
                customization: draft,
              }
            : {
                profileId: profile.id,
                baseSkinId,
                customization: draft,
              },
        ),
      });

      if (!response.ok) throw new Error("Save failed");

      const data = (await response.json()) as {
        profile?: ProfileDto;
        customization?: { name: string };
      };
      if (data.profile) {
        queryClient.setQueryData(PROFILE_QUERY_KEY, { profile: data.profile });
      } else {
        await queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
      }

      toast.success(
        mode === "update"
          ? "Custom skin updated"
          : `Saved as ${data.customization?.name ?? "custom skin"}`,
      );
    } catch {
      toast.error("Could not save custom skin");
    } finally {
      setSaving(false);
    }
  }

  function handleSave() {
    if (!requireFeature("customSkinPreset")) return;
    if (editingCustom && profile.skinCustomization) {
      void persistCustomSkin("update");
      return;
    }
    void persistCustomSkin("create");
  }

  function handleSaveAsNew() {
    if (!requireFeature("customSkinPreset")) return;
    void persistCustomSkin("create");
  }

  function handleResetDraft() {
    setDraft(draftCustomizationFromProfile(profile));
    toast.success("Draft reset");
  }

  function handlePreviewDraft() {
    const url = buildDraftPreviewUrl(
      window.location.origin,
      profile.username,
      draft,
    );
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const tabs = useMemo(
    () =>
      [
        "colors",
        "typography",
        "layout",
        "background",
        ...(showSkinTab ? (["skin"] as const) : []),
      ] as TabId[],
    [showSkinTab],
  );

  return (
    <Card className={cn("flex flex-col p-5", !embedded && "mt-6")}>
      <div>
        <h3 className="font-display text-lg font-bold text-clad-ink">
          Customize look
        </h3>
        <p className="text-sm text-clad-ink-muted">
          Live preview updates as you edit.
          {canSave
            ? " Save to add a custom skin (named automatically)."
            : " Upgrade to Pro to save your custom skin."}
        </p>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-6">
        <CustomizerTabNav
          tabs={tabs}
          activeTab={tab}
          onChange={setCustomizerTab}
        />

        <div className="min-w-0">
          {tab === "colors" ? (
            <ColorControls
              colorOverrides={draft.colors}
              defaultColors={defaults.colors}
              onChange={setColorOverride}
            />
          ) : null}

          {tab === "typography" ? (
            <div className="grid gap-5">
              {TYPOGRAPHY_FONT_ROLES.map(({ key, label }) => (
                <label key={key} className="grid gap-2 text-sm">
                  <span className="font-medium text-clad-ink">{label}</span>
                  <FontSelect
                    value={typographyFontId(key)}
                    onChange={(fontId) => setTypographyFont(key, fontId)}
                  />
                </label>
              ))}
            </div>
          ) : null}

          {tab === "layout" ? (
            <LayoutControls
              skinId={baseSkinId}
              values={merged.layout}
              onChange={setLayoutValue}
            />
          ) : null}

          {tab === "background" ? (
            <BackgroundControls
              background={merged.background}
              colors={merged.colors}
              defaultColors={defaults.colors}
              colorOverrides={draft.colors}
              onBackgroundChange={setBackgroundValue}
              onBackgroundPatch={setBackgroundPatch}
              onColorChange={setColorOverride}
            />
          ) : null}

          {tab === "skin" && showSkinTab ? (
            <CustomControls
              skinId={baseSkinId}
              customOverrides={draft.custom}
              defaultCustom={defaults.custom}
              onChange={setCustomOverride}
            />
          ) : null}
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 border-t border-clad-border pt-4">
        {!canSave ? (
          <p className="text-xs text-clad-ink-muted">
            Preview changes in the panel or a new tab. Upgrade to Pro to save
            custom skins.
          </p>
        ) : null}
        <div className="flex flex-nowrap items-center justify-end gap-2 sm:flex-wrap">
        <Button
          variant="secondary"
          size="sm"
          onClick={handlePreviewDraft}
          aria-label="Preview draft in new tab"
          className="h-9 shrink-0 gap-1.5 px-2.5 sm:px-4"
        >
          <ArrowSquareOut className="h-4 w-4 shrink-0" />
          <span className="text-xs sm:text-sm">Preview</span>
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleResetDraft}
          disabled={saving}
          aria-label="Reset"
          className="size-9 shrink-0 px-0 sm:h-9 sm:w-auto sm:px-4"
        >
          <ArrowCounterClockwise className="h-4 w-4" />
          <span className="hidden sm:inline">Reset</span>
        </Button>
        {editingCustom ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSaveAsNew}
            disabled={saving}
            aria-label="Save as new custom skin"
            className="h-9 shrink-0 gap-1.5 px-2.5 sm:px-4"
          >
            <FilePlus className="h-4 w-4 shrink-0" />
            <span className="text-xs sm:hidden">New</span>
            <span className="hidden sm:inline">Save as new</span>
          </Button>
        ) : null}
        <Button
          size="sm"
          onClick={handleSave}
          disabled={saving}
          aria-label={editingCustom ? "Save changes" : "Save custom skin"}
          className="h-9 shrink-0 gap-1.5 px-2.5 sm:px-4"
        >
          {saving ? (
            <CircleNotch className="h-4 w-4 shrink-0 animate-spin" />
          ) : (
            <FloppyDisk className="h-4 w-4 shrink-0" />
          )}
          <span className="text-xs sm:hidden">Save</span>
          <span className="hidden sm:inline">
            {editingCustom ? "Save changes" : "Save custom skin"}
          </span>
        </Button>
        </div>
      </div>
    </Card>
  );
}
