type SkinBlockIndexProps = {
  skinId: string;
  index: number;
};

/** Per-block index badge — terminal only (`ls` row numbers). */
export function SkinBlockIndex({ skinId, index }: SkinBlockIndexProps) {
  if (skinId !== "skin.terminal") {
    return null;
  }

  return (
    <span className="skin-block-index" aria-hidden>
      {String(index + 1).padStart(2, "0")}
    </span>
  );
}
