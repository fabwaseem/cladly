type JsonLdProps = {
  data: Record<string, unknown>;
};

export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        // Escape `<` to prevent script-tag injection from user content
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
