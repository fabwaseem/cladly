"use client";

import {
  PillSelect,
  SwitchField,
  TextAreaField,
  TextField,
} from "@/components/dashboard/blocks/editors/fields";
import { AppearanceField } from "@/components/dashboard/blocks/editors/appearance-field";
import { BlockImageField, type DeferredBlockImageProps } from "@/components/uploads/block-image-field";
import { Button } from "@/components/ui/button";
import type {
  BannerBlockConfig,
  ButtonBlockConfig,
  CalendarBlockConfig,
  ContactBlockConfig,
  CountdownBlockConfig,
  DividerBlockConfig,
  DownloadBlockConfig,
  ImageBlockConfig,
  MapBlockConfig,
  MusicBlockConfig,
  NewsletterBlockConfig,
  ProductBlockConfig,
  QuoteBlockConfig,
  StatsBlockConfig,
  TextBlockConfig,
  VideoBlockConfig,
} from "@/lib/blocks/types";

type EditorProps<T> = {
  value: T;
  onChange: (next: T) => void;
};

/* ── Text ── */

export function TextEditor({ value, onChange }: EditorProps<TextBlockConfig>) {
  return (
    <div className="space-y-4">
      <TextAreaField
        label="Text"
        value={value.content}
        onChange={(content) => onChange({ ...value, content })}
        placeholder="Write something…"
        maxLength={500}
      />
      <PillSelect
        label="Style"
        value={value.style}
        options={[
          { value: "heading", label: "Heading" },
          { value: "subheading", label: "Subheading" },
          { value: "paragraph", label: "Paragraph" },
        ]}
        onChange={(style) => onChange({ ...value, style })}
      />
      <PillSelect
        label="Alignment"
        value={value.align}
        options={[
          { value: "left", label: "Left" },
          { value: "center", label: "Center" },
          { value: "right", label: "Right" },
        ]}
        onChange={(align) => onChange({ ...value, align })}
      />
    </div>
  );
}

/* ── Button ── */

export function ButtonEditor({ value, onChange }: EditorProps<ButtonBlockConfig>) {
  return (
    <div className="space-y-4">
      <TextField
        label="Label"
        value={value.label}
        onChange={(label) => onChange({ ...value, label })}
        placeholder="Visit my website"
        maxLength={60}
      />
      <TextField
        label="URL"
        value={value.url}
        onChange={(url) => onChange({ ...value, url })}
        placeholder="https://yoursite.com"
      />
      <PillSelect
        label="Style"
        value={value.variant}
        options={[
          { value: "fill", label: "Fill" },
          { value: "outline", label: "Outline" },
          { value: "soft", label: "Soft" },
        ]}
        onChange={(variant) => onChange({ ...value, variant })}
      />
      <PillSelect
        label="Size"
        value={value.size}
        options={[
          { value: "md", label: "Regular" },
          { value: "lg", label: "Large" },
        ]}
        onChange={(size) => onChange({ ...value, size })}
      />
      <AppearanceField
        value={value.appearance}
        onChange={(appearance) => onChange({ ...value, appearance })}
      />
    </div>
  );
}

/* ── Image ── */

export function ImageEditor({
  value,
  onChange,
  imageUpload,
  disabled,
}: EditorProps<ImageBlockConfig> & {
  imageUpload: DeferredBlockImageProps;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-4">
      <BlockImageField
        label="Image"
        hint="Upload a photo or graphic for this block."
        value={value.url}
        upload={{ ...imageUpload, disabled: disabled || imageUpload.disabled }}
        aspectClassName="aspect-video"
      />
      <TextField
        label="Alt text"
        value={value.alt}
        onChange={(alt) => onChange({ ...value, alt })}
        placeholder="Describe the image"
        maxLength={160}
      />
      <TextField
        label="Caption (optional)"
        value={value.caption ?? ""}
        onChange={(caption) => onChange({ ...value, caption })}
        maxLength={120}
      />
      <TextField
        label="Link URL (optional)"
        value={value.linkUrl ?? ""}
        onChange={(linkUrl) => onChange({ ...value, linkUrl })}
        placeholder="Open this when the image is tapped"
      />
      <PillSelect
        label="Corners"
        value={value.radius}
        options={[
          { value: "none", label: "Square" },
          { value: "md", label: "Rounded" },
          { value: "xl", label: "Extra round" },
        ]}
        onChange={(radius) => onChange({ ...value, radius })}
      />
    </div>
  );
}

/* ── Divider ── */

export function DividerEditor({ value, onChange }: EditorProps<DividerBlockConfig>) {
  return (
    <div className="space-y-4">
      <PillSelect
        label="Style"
        value={value.style}
        options={[
          { value: "line", label: "Line" },
          { value: "dots", label: "Dots" },
          { value: "space", label: "Space" },
        ]}
        onChange={(style) => onChange({ ...value, style })}
      />
      <PillSelect
        label="Spacing"
        value={value.spacing}
        options={[
          { value: "sm", label: "Small" },
          { value: "md", label: "Medium" },
          { value: "lg", label: "Large" },
        ]}
        onChange={(spacing) => onChange({ ...value, spacing })}
      />
    </div>
  );
}

/* ── Video ── */

export function VideoEditor({ value, onChange }: EditorProps<VideoBlockConfig>) {
  return (
    <div className="space-y-4">
      <TextField
        label="Video URL"
        value={value.url}
        onChange={(url) => onChange({ ...value, url })}
        placeholder="https://youtube.com/watch?v=…"
        hint="YouTube or Vimeo links are embedded as a player."
      />
      <TextField
        label="Title (optional)"
        value={value.title ?? ""}
        onChange={(title) => onChange({ ...value, title })}
        maxLength={80}
      />
    </div>
  );
}

/* ── Music ── */

export function MusicEditor({ value, onChange }: EditorProps<MusicBlockConfig>) {
  return (
    <TextField
      label="Music URL"
      value={value.url}
      onChange={(url) => onChange({ ...value, url })}
      placeholder="https://open.spotify.com/track/…"
      hint="Spotify, SoundCloud, or Apple Music links are embedded as a player."
    />
  );
}

/* ── Map ── */

export function MapEditor({ value, onChange }: EditorProps<MapBlockConfig>) {
  return (
    <div className="space-y-4">
      <TextField
        label="Address"
        value={value.address}
        onChange={(address) => onChange({ ...value, address })}
        placeholder="221B Baker Street, London"
        maxLength={200}
      />
      <TextField
        label="Label (optional)"
        value={value.label ?? ""}
        onChange={(label) => onChange({ ...value, label })}
        placeholder="Visit our studio"
        maxLength={80}
      />
      <PillSelect
        label="Zoom"
        value={value.zoom}
        options={[
          { value: 10, label: "City" },
          { value: 14, label: "District" },
          { value: 17, label: "Street" },
        ]}
        onChange={(zoom) => onChange({ ...value, zoom })}
      />
    </div>
  );
}

/* ── Product ── */

export function ProductEditor({
  value,
  onChange,
  imageUpload,
  disabled,
}: EditorProps<ProductBlockConfig> & {
  imageUpload: DeferredBlockImageProps;
  disabled?: boolean;
}) {
  return (
    <div className="space-y-4">
      <TextField
        label="Title"
        value={value.title}
        onChange={(title) => onChange({ ...value, title })}
        placeholder="Digital Marketing E-Book"
        maxLength={80}
      />
      <TextField
        label="Description (optional)"
        value={value.description ?? ""}
        onChange={(description) => onChange({ ...value, description })}
        maxLength={200}
      />
      <BlockImageField
        label="Product image (optional)"
        value={value.imageUrl ?? ""}
        upload={{ ...imageUpload, disabled: disabled || imageUpload.disabled }}
        aspectClassName="aspect-square"
        recommendedSize="Square works best"
      />
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label="Price"
          value={value.price}
          onChange={(price) => onChange({ ...value, price })}
          placeholder="690K"
          maxLength={20}
        />
        <TextField
          label="Currency"
          value={value.currency}
          onChange={(currency) => onChange({ ...value, currency: currency.toUpperCase() })}
          placeholder="USD"
          maxLength={3}
        />
      </div>
      <TextField
        label="Buy URL"
        value={value.buyUrl}
        onChange={(buyUrl) => onChange({ ...value, buyUrl })}
        placeholder="https://gumroad.com/…"
      />
      <TextField
        label="Button label (optional)"
        value={value.buttonLabel ?? ""}
        onChange={(buttonLabel) => onChange({ ...value, buttonLabel })}
        placeholder="Defaults to the price"
        maxLength={30}
      />
      <AppearanceField
        value={value.appearance}
        onChange={(appearance) => onChange({ ...value, appearance })}
      />
    </div>
  );
}

/* ── Calendar ── */

export function CalendarEditor({ value, onChange }: EditorProps<CalendarBlockConfig>) {
  return (
    <div className="space-y-4">
      <TextField
        label="Booking URL"
        value={value.url}
        onChange={(url) => onChange({ ...value, url })}
        placeholder="https://calendly.com/you/intro"
        hint="Calendly, Cal.com, or any booking page."
      />
      <TextField
        label="Title (optional)"
        value={value.title ?? ""}
        onChange={(title) => onChange({ ...value, title })}
        placeholder="Book a time"
        maxLength={80}
      />
      <PillSelect
        label="Display"
        value={value.mode}
        options={[
          { value: "link", label: "Button" },
          { value: "embed", label: "Embedded" },
        ]}
        onChange={(mode) => onChange({ ...value, mode })}
      />
      <AppearanceField
        value={value.appearance}
        onChange={(appearance) => onChange({ ...value, appearance })}
      />
    </div>
  );
}

/* ── Newsletter ── */

export function NewsletterEditor({
  value,
  onChange,
}: EditorProps<NewsletterBlockConfig>) {
  return (
    <div className="space-y-4">
      <TextField
        label="Title"
        value={value.title}
        onChange={(title) => onChange({ ...value, title })}
        maxLength={80}
      />
      <TextAreaField
        label="Description (optional)"
        value={value.description ?? ""}
        onChange={(description) => onChange({ ...value, description })}
        maxLength={200}
        rows={2}
      />
      <TextField
        label="Button label"
        value={value.buttonLabel}
        onChange={(buttonLabel) => onChange({ ...value, buttonLabel })}
        maxLength={40}
      />
      <p className="text-xs text-clad-ink-muted">
        Emails collected here show up under Audience.
      </p>
    </div>
  );
}

/* ── Countdown (targetDate uses the local datetime-local format in drafts) ── */

export function CountdownEditor({
  value,
  onChange,
}: EditorProps<CountdownBlockConfig>) {
  return (
    <div className="space-y-4">
      <TextField
        label="Title"
        value={value.title}
        onChange={(title) => onChange({ ...value, title })}
        placeholder="Launching in…"
        maxLength={80}
      />
      <TextField
        label="Date & time"
        type="datetime-local"
        value={value.targetDate}
        onChange={(targetDate) => onChange({ ...value, targetDate })}
      />
      <SwitchField
        label="Show unit labels"
        description="Days / Hours / Min / Sec under the numbers."
        checked={value.showLabels}
        onCheckedChange={(showLabels) => onChange({ ...value, showLabels })}
      />
    </div>
  );
}

/* ── Contact form ── */

export function ContactEditor({ value, onChange }: EditorProps<ContactBlockConfig>) {
  return (
    <div className="space-y-4">
      <TextField
        label="Title"
        value={value.title}
        onChange={(title) => onChange({ ...value, title })}
        maxLength={80}
      />
      <TextAreaField
        label="Description (optional)"
        value={value.description ?? ""}
        onChange={(description) => onChange({ ...value, description })}
        maxLength={200}
        rows={2}
      />
      <SwitchField
        label="Ask for name"
        checked={value.collectName}
        onCheckedChange={(collectName) => onChange({ ...value, collectName })}
      />
      <SwitchField
        label="Ask for phone number"
        checked={value.collectPhone}
        onCheckedChange={(collectPhone) => onChange({ ...value, collectPhone })}
      />
      <TextField
        label="Button label"
        value={value.buttonLabel}
        onChange={(buttonLabel) => onChange({ ...value, buttonLabel })}
        maxLength={40}
      />
      <p className="text-xs text-clad-ink-muted">
        Messages land in your Audience tab. Email and message are always asked.
      </p>
    </div>
  );
}

/* ── Banner ── */

export function BannerEditor({ value, onChange }: EditorProps<BannerBlockConfig>) {
  return (
    <div className="space-y-4">
      <TextField
        label="Title"
        value={value.title}
        onChange={(title) => onChange({ ...value, title })}
        placeholder="New drop live now!"
        maxLength={80}
      />
      <TextAreaField
        label="Message (optional)"
        value={value.message ?? ""}
        onChange={(message) => onChange({ ...value, message })}
        maxLength={200}
        rows={2}
      />
      <TextField
        label="Link URL (optional)"
        value={value.url ?? ""}
        onChange={(url) => onChange({ ...value, url })}
        placeholder="https://…"
      />
      <TextField
        label="Button label (optional)"
        value={value.buttonLabel ?? ""}
        onChange={(buttonLabel) => onChange({ ...value, buttonLabel })}
        placeholder="Shop now"
        maxLength={40}
      />
      <PillSelect
        label="Style"
        value={value.style}
        options={[
          { value: "accent", label: "Accent" },
          { value: "neutral", label: "Neutral" },
          { value: "dark", label: "Dark" },
        ]}
        onChange={(style) => onChange({ ...value, style })}
      />
    </div>
  );
}

/* ── Quote ── */

export function QuoteEditor({ value, onChange }: EditorProps<QuoteBlockConfig>) {
  return (
    <div className="space-y-4">
      <TextAreaField
        label="Quote"
        value={value.quote}
        onChange={(quote) => onChange({ ...value, quote })}
        placeholder="Absolutely loved working with them…"
        maxLength={500}
        rows={3}
      />
      <TextField
        label="Author (optional)"
        value={value.author ?? ""}
        onChange={(author) => onChange({ ...value, author })}
        maxLength={80}
      />
      <TextField
        label="Role / title (optional)"
        value={value.role ?? ""}
        onChange={(role) => onChange({ ...value, role })}
        placeholder="CEO, Acme Inc."
        maxLength={80}
      />
      <PillSelect
        label="Alignment"
        value={value.align}
        options={[
          { value: "left", label: "Left" },
          { value: "center", label: "Center" },
        ]}
        onChange={(align) => onChange({ ...value, align })}
      />
    </div>
  );
}

/* ── Stats ── */

export function StatsEditor({ value, onChange }: EditorProps<StatsBlockConfig>) {
  function updateItem(index: number, patch: Partial<StatsBlockConfig["items"][number]>) {
    onChange({
      ...value,
      items: value.items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    });
  }

  return (
    <div className="space-y-4">
      <TextField
        label="Title (optional)"
        value={value.title ?? ""}
        onChange={(title) => onChange({ ...value, title })}
        placeholder="By the numbers"
        maxLength={80}
      />
      <div className="space-y-2.5">
        {value.items.map((item, index) => (
          <div key={index} className="grid grid-cols-2 gap-2">
            <TextField
              label={`Stat ${index + 1} value`}
              value={item.value}
              onChange={(statValue) => updateItem(index, { value: statValue })}
              placeholder="10K+"
              maxLength={20}
            />
            <TextField
              label="Label"
              value={item.label}
              onChange={(label) => updateItem(index, { label })}
              placeholder="Followers"
              maxLength={40}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        {value.items.length < 4 ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              onChange({ ...value, items: [...value.items, { value: "", label: "" }] })
            }
          >
            Add stat
          </Button>
        ) : null}
        {value.items.length > 2 ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              onChange({ ...value, items: value.items.slice(0, -1) })
            }
          >
            Remove last
          </Button>
        ) : null}
      </div>
    </div>
  );
}

/* ── Download ── */

export function DownloadEditor({ value, onChange }: EditorProps<DownloadBlockConfig>) {
  return (
    <div className="space-y-4">
      <TextField
        label="Title"
        value={value.title}
        onChange={(title) => onChange({ ...value, title })}
        placeholder="Media kit PDF"
        maxLength={80}
      />
      <TextAreaField
        label="Description (optional)"
        value={value.description ?? ""}
        onChange={(description) => onChange({ ...value, description })}
        maxLength={200}
        rows={2}
      />
      <TextField
        label="File URL"
        value={value.fileUrl}
        onChange={(fileUrl) => onChange({ ...value, fileUrl })}
        placeholder="https://…/file.pdf"
        hint="Direct link to a PDF, zip, or other file."
      />
      <TextField
        label="Button label"
        value={value.buttonLabel}
        onChange={(buttonLabel) => onChange({ ...value, buttonLabel })}
        maxLength={40}
      />
      <AppearanceField
        value={value.appearance}
        onChange={(appearance) => onChange({ ...value, appearance })}
      />
    </div>
  );
}
