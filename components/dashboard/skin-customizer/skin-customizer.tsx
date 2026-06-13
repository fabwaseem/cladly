"use client";

import {
  ArrowCounterClockwise,
  CircleNotch,
  Copy,
  FloppyDisk,
} from "@phosphor-icons/react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BackgroundControls } from "@/components/dashboard/skin-customizer/background-controls";
import { ColorPicker } from "@/components/dashboard/color-picker";
import { LayoutControls } from "@/components/dashboard/skin-customizer/layout-controls";
import { FontSelect } from "@/components/dashboard/font-select";
import type { ProfileDto } from "@/lib/api/types";
import { PROFILE_QUERY_KEY } from "@/lib/hooks/use-profile";
import type { ProfileFontId } from "@/lib/fonts/profile-font-meta";
import { AiGeneratePanel } from "@/components/dashboard/skin-customizer/ai-generate-panel";
import { canEditToken, getUserPlanTier } from "@/lib/skins/access";
import {
  fontIdFromTypographyStack,
  TYPOGRAPHY_FONT_ROLES,
  typographyStackFromFontId,
  type TypographyFontRole,
} from "@/lib/skins/typography-fonts";
import { isCustomSkinId } from "@/lib/skins/custom-skin-id";
import { COLOR_LABELS, EDITABLE_COLOR_KEYS } from "@/lib/skins/customizer-config";
import { getSkinTokens } from "@/lib/skins/definitions";
import { buildDraftPreviewUrl } from "@/lib/skins/draft-url";
import { loadGoogleFont } from "@/lib/skins/font-loader";
import { postSkinTokenPreview } from "@/lib/skins/hooks/use-skin-token-preview";
import { draftCustomizationFromProfile } from "@/lib/skins/resolve-profile-skin";
import { resolveTokens, skinShellBackgroundStyle, tokensToCssVars } from "@/lib/skins/resolve-tokens";
import type { SkinBackgroundTokens, SkinColorTokens, SkinCustomizationDto, SkinLayoutTokens, UserSkinCustomization } from "@/lib/skins/tokens";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { useQueryClient } from "@tanstack/react-query";

type SkinCustomizerProps = {
  profile: ProfileDto;
  onCustomizationChange?: (customization: SkinCustomizationDto | null) => void;
  /** When true, renders without top margin (inside Customize tab). */
  embedded?: boolean;
};

type TabId = "colors" | "typography" | "layout" | "background" | "ai";

export function SkinCustomizer({
  profile,
  onCustomizationChange,
  embedded = false,
}: SkinCustomizerProps) {
  const queryClient = useQueryClient();
  const baseSkinId = profile.baseSkinId;
  const defaults = getSkinTokens(baseSkinId);
  const editingCustom = isCustomSkinId(profile.skinId);

  const [tab, setTab] = useState<TabId>("colors");
  const [draft, setDraft] = useState<UserSkinCustomization>(() =>
    draftCustomizationFromProfile(profile),
  );
  const [skinName, setSkinName] = useState(
    profile.skinCustomization?.name ?? "",
  );
  const [tier, setTier] = useState<"free" | "pro" | "business">("free");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getUserPlanTier(profile.userId).then(setTier);
  }, [profile.userId]);

  useEffect(() => {
    setDraft(draftCustomizationFromProfile(profile));
    setSkinName(profile.skinCustomization?.name ?? "");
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
        tokensToCssVars(resolved),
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
    <K extends keyof SkinBackgroundTokens>(key: K, value: SkinBackgroundTokens[K]) => {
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

  useEffect(() => {
    pushPreview(draft);
    const hasCustomization = Boolean(
      draft.colors || draft.typography || draft.layout || draft.background,
    );
    if (!hasCustomization) {
      onCustomizationChange?.(null);
      return;
    }

    onCustomizationChange?.({
      id: profile.skinCustomization?.id ?? "draft",
      baseSkinId,
      name: skinName || "Draft",
      colors: draft.colors,
      typography: draft.typography,
      layout: draft.layout,
      background: draft.background,
    });
  }, [draft, pushPreview, onCustomizationChange, baseSkinId, skinName, profile.skinCustomization?.id]);

  async function persistCustomSkin(mode: "create" | "update") {
    const trimmedName = skinName.trim();
    if (!trimmedName) {
      toast.error("Give your custom skin a name");
      return;
    }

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
                name: trimmedName,
                customization: draft,
              }
            : {
                profileId: profile.id,
                baseSkinId,
                name: trimmedName,
                customization: draft,
              },
        ),
      });

      if (!response.ok) throw new Error("Save failed");

      const data = (await response.json()) as { profile?: ProfileDto };
      if (data.profile) {
        queryClient.setQueryData(PROFILE_QUERY_KEY, { profile: data.profile });
      } else {
        await queryClient.invalidateQueries({ queryKey: PROFILE_QUERY_KEY });
      }

      toast.success(
        mode === "update" ? "Custom skin updated" : "Custom skin saved",
      );
    } catch {
      toast.error("Could not save custom skin");
    } finally {
      setSaving(false);
    }
  }

  function handleSave() {
    if (editingCustom && profile.skinCustomization) {
      void persistCustomSkin("update");
      return;
    }
    void persistCustomSkin("create");
  }

  function handleSaveAsNew() {
    void persistCustomSkin("create");
  }

  function handleResetDraft() {
    setDraft(draftCustomizationFromProfile(profile));
    setSkinName(profile.skinCustomization?.name ?? "");
    toast.success("Draft reset");
  }

  function handleAiGenerated(tokens: UserSkinCustomization, prompt: string) {
    updateDraft(tokens);
    if (!skinName.trim()) {
      const suggested = prompt
        .split(/[,.\n]/)[0]
        ?.trim()
        .slice(0, 40);
      if (suggested) setSkinName(suggested);
    }
    toast.success("AI look generated — preview updated");
  }

  function handleShareDraft() {
    const url = buildDraftPreviewUrl(
      window.location.origin,
      profile.username,
      draft,
    );
    void navigator.clipboard.writeText(url);
    toast.success("Draft preview link copied");
  }

  const canEditColors = canEditToken(tier, "colorEditing");
  const canEditFonts = canEditToken(tier, "fontEditing");
  const canEditLayout = canEditToken(tier, "layoutEditing");
  const canEditBackground = canEditToken(tier, "backgroundType");
  const canUseAi = canEditToken(tier, "aiGeneration");

  return (
    <Card className={cn("flex flex-col p-5", !embedded && "mt-6")}>
      <div>
        <h3 className="font-display text-lg font-bold text-clad-ink">
          Customize look
        </h3>
        <p className="text-sm text-clad-ink-muted">
          Live preview updates as you edit. Save to store a named custom skin.
        </p>
      </div>

      <label className="mt-4 grid gap-1.5 text-sm">
        <span className="font-medium text-clad-ink">Custom skin name</span>
        <Input
          value={skinName}
          onChange={(event) => setSkinName(event.target.value)}
          placeholder="e.g. Midnight Terminal"
          maxLength={60}
        />
      </label>

      <div className="mt-4 flex flex-wrap gap-2">
        {(
          [
            "colors",
            "typography",
            "layout",
            "background",
            "ai",
          ] as TabId[]
        ).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={cn(
              "rounded-clad-md px-3 py-1.5 text-sm capitalize transition-colors",
              tab === id
                ? "bg-clad-accent text-white"
                : "bg-clad-surface-2 text-clad-ink-muted hover:text-clad-ink",
            )}
          >
            {id}
          </button>
        ))}
      </div>

      {tab === "colors" ? (
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          {EDITABLE_COLOR_KEYS.map((key) => (
            <ColorPicker
              key={key}
              label={COLOR_LABELS[key]}
              value={draft.colors?.[key] ?? null}
              fallback={defaults.colors[key]}
              onChange={(value) => setColorOverride(key, value)}
              disabled={!canEditColors}
            />
          ))}
          {!canEditColors ? (
            <p className="sm:col-span-2 text-xs text-clad-ink-muted">
              Free plan: limited color editing. Pro unlocks all color controls.
            </p>
          ) : null}
        </div>
      ) : null}

      {tab === "typography" ? (
        <div className="mt-4 grid gap-5">
          {TYPOGRAPHY_FONT_ROLES.map(({ key, label }) => (
            <label key={key} className="grid gap-2 text-sm">
              <span className="font-medium text-clad-ink">{label}</span>
              <FontSelect
                value={typographyFontId(key)}
                onChange={(fontId) => setTypographyFont(key, fontId)}
                disabled={!canEditFonts}
              />
            </label>
          ))}
          {!canEditFonts ? (
            <p className="text-xs text-clad-ink-muted">
              Free plan: limited font editing. Pro unlocks all typography controls.
            </p>
          ) : null}
        </div>
      ) : null}

      {tab === "layout" ? (
        <>
          <LayoutControls
            values={merged.layout}
            onChange={setLayoutValue}
            disabled={!canEditLayout}
          />
          {!canEditLayout ? (
            <p className="mt-2 text-xs text-clad-ink-muted">
              Free plan: limited layout editing. Pro unlocks all layout controls.
            </p>
          ) : null}
        </>
      ) : null}

      {tab === "background" ? (
        <>
          <BackgroundControls
            background={merged.background}
            colors={merged.colors}
            defaultColors={defaults.colors}
            colorOverrides={draft.colors}
            onBackgroundChange={setBackgroundValue}
            onBackgroundPatch={setBackgroundPatch}
            onColorChange={setColorOverride}
            disabled={!canEditBackground}
          />
          {!canEditBackground ? (
            <p className="mt-2 text-xs text-clad-ink-muted">
              Free plan: limited background editing. Pro unlocks all background controls.
            </p>
          ) : null}
        </>
      ) : null}

      {tab === "ai" ? (
        <AiGeneratePanel
          skinId={baseSkinId}
          disabled={!canUseAi}
          onGenerated={handleAiGenerated}
        />
      ) : null}

      <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-clad-border pt-4">
        <Button variant="secondary" size="sm" onClick={handleShareDraft}>
          <Copy className="h-4 w-4" />
          Share draft
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={handleResetDraft}
          disabled={saving}
        >
          <ArrowCounterClockwise className="h-4 w-4" />
          Reset draft
        </Button>
        {editingCustom ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSaveAsNew}
            disabled={saving}
          >
            <FloppyDisk className="h-4 w-4" />
            Save as new
          </Button>
        ) : null}
        <Button size="sm" onClick={handleSave} disabled={saving}>
          {saving ? (
            <CircleNotch className="h-4 w-4 animate-spin" />
          ) : (
            <FloppyDisk className="h-4 w-4" />
          )}
          {editingCustom ? "Save changes" : "Save custom skin"}
        </Button>
      </div>
    </Card>
  );
}
