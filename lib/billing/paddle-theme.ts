export const CLADLY_PADDLE_FRAME_TARGET = "cladly-paddle-checkout";

export type PaddleCheckoutTheme = "light" | "dark";

/** Reference values for Paddle Dashboard → Checkout → Branded inline checkout. */
export const CLADLY_PADDLE_BRAND = {
  light: {
    accent: "#5b4fe8",
    accentHover: "#4a3fd4",
    surface: "#fffcf8",
    surfaceMuted: "#f3ede4",
    ink: "#12100e",
    inkMuted: "#6b6560",
    border: "rgba(18, 16, 14, 0.1)",
    focus: "rgba(91, 79, 232, 0.35)",
    radius: "14px",
    fontFamily: "DM Sans, system-ui, sans-serif",
  },
  dark: {
    accent: "#7b72ff",
    accentHover: "#958eff",
    surface: "#161412",
    surfaceMuted: "#1e1b18",
    ink: "#f2ede6",
    inkMuted: "#9a948c",
    border: "rgba(242, 237, 230, 0.08)",
    focus: "rgba(123, 114, 255, 0.4)",
    radius: "14px",
    fontFamily: "DM Sans, system-ui, sans-serif",
  },
} as const;

export function getPaddleFrameStyle(): string {
  return [
    "width: 100%",
    "min-width: 312px",
    "background-color: transparent",
    "border: none",
    "border-radius: 0",
  ].join("; ");
}

export function getPaddleCheckoutSettings(options: {
  theme: PaddleCheckoutTheme;
  allowDiscountRemoval: boolean;
  allowLogout?: boolean;
}) {
  const locale =
    typeof navigator !== "undefined"
      ? navigator.language.split("-")[0] || "en"
      : "en";

  return {
    displayMode: "inline" as const,
    frameTarget: CLADLY_PADDLE_FRAME_TARGET,
    frameInitialHeight: 520,
    frameStyle: getPaddleFrameStyle(),
    theme: options.theme,
    variant: "one-page" as const,
    allowLogout: options.allowLogout ?? true,
    allowDiscountRemoval: options.allowDiscountRemoval,
    showAddDiscounts: true,
    locale,
  };
}
