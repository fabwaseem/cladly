"use client";

import {
  CalendarBlank,
  ChatsCircle,
  CursorClick,
  DownloadSimple,
  EnvelopeSimple,
  HourglassMedium,
  Image as ImageIcon,
  LinkSimple,
  MapPin,
  MegaphoneSimple,
  Minus,
  MusicNotes,
  Question,
  Quotes,
  ShareNetwork,
  ShoppingBagOpen,
  SquaresFour,
  StackSimple,
  TextT,
  TrendUp,
  YoutubeLogo,
  type Icon,
} from "@phosphor-icons/react";

import type { BlockType } from "@/lib/blocks/types";
import { cn } from "@/lib/utils";

const ICONS: Record<BlockType, Icon> = {
  link: LinkSimple,
  linkGroup: StackSimple,
  button: CursorClick,
  buttonGroup: StackSimple,
  text: TextT,
  image: ImageIcon,
  divider: Minus,
  gallery: SquaresFour,
  video: YoutubeLogo,
  music: MusicNotes,
  map: MapPin,
  product: ShoppingBagOpen,
  calendar: CalendarBlank,
  social: ShareNetwork,
  faq: Question,
  countdown: HourglassMedium,
  newsletter: EnvelopeSimple,
  contact: ChatsCircle,
  banner: MegaphoneSimple,
  quote: Quotes,
  stats: TrendUp,
  download: DownloadSimple,
};

const TINTS: Record<BlockType, string> = {
  link: "bg-amber-500",
  linkGroup: "bg-amber-600",
  button: "bg-indigo-500",
  buttonGroup: "bg-indigo-600",
  text: "bg-violet-500",
  image: "bg-pink-500",
  divider: "bg-neutral-400",
  gallery: "bg-fuchsia-500",
  video: "bg-red-500",
  music: "bg-emerald-500",
  map: "bg-cyan-500",
  product: "bg-blue-500",
  calendar: "bg-orange-500",
  social: "bg-sky-500",
  faq: "bg-teal-500",
  countdown: "bg-rose-500",
  newsletter: "bg-purple-500",
  contact: "bg-lime-600",
  banner: "bg-yellow-500",
  quote: "bg-stone-500",
  stats: "bg-emerald-600",
  download: "bg-slate-600",
};

export function blockIconComponent(type: BlockType): Icon {
  return ICONS[type];
}

export function BlockIcon({
  type,
  className,
  iconClassName,
}: {
  type: BlockType;
  className?: string;
  iconClassName?: string;
}) {
  const Icon = ICONS[type];

  return (
    <span
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-clad-md text-white shadow-[0_2px_8px_rgba(0,0,0,0.12)]",
        TINTS[type],
        className,
      )}
    >
      <Icon className={cn("h-4.5 w-4.5", iconClassName)} weight="duotone" />
    </span>
  );
}
