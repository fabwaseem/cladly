"use client";

import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import Link from "next/link";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { SkinPhonePreview } from "@/components/skins/skin-phone-preview";
import { CAROUSEL_SKINS } from "@/lib/landing/cinematic/constants";
import { skinDemoHref } from "@/lib/skins/demo-profiles";
import { cn } from "@/lib/utils";

import { ArrowUpRight } from "./icons";
import { TagChip } from "./ui/primitives";

const SKIN_COUNT = CAROUSEL_SKINS.length;
const LOOP_COPIES = 3;
const START_INDEX = SKIN_COUNT;

type CarouselSlide = (typeof CAROUSEL_SKINS)[number] & { copy: number };

const CAROUSEL_SLIDES: CarouselSlide[] = Array.from({ length: LOOP_COPIES }, (_, copy) =>
  CAROUSEL_SKINS.map((item) => ({ ...item, copy })),
).flat();

export function SkinsCarousel() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: false,
      align: "start",
      duration: 28,
      skipSnaps: false,
      containScroll: false,
      startIndex: START_INDEX,
    },
    [
      Autoplay({
        delay: 5500,
        stopOnInteraction: true,
        stopOnMouseEnter: true,
      }),
    ],
  );

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);
  const scrollTo = useCallback(
    (logicalIndex: number) => {
      if (!emblaApi) return;
      const current = emblaApi.selectedScrollSnap();
      const block = Math.floor(current / SKIN_COUNT);
      emblaApi.scrollTo(block * SKIN_COUNT + logicalIndex);
    },
    [emblaApi],
  );

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap() % SKIN_COUNT);
  }, [emblaApi]);

  const recenterIfNeeded = useCallback(() => {
    if (!emblaApi) return;
    const snap = emblaApi.selectedScrollSnap();
    if (snap < SKIN_COUNT) {
      emblaApi.scrollTo(snap + SKIN_COUNT, true);
    } else if (snap >= SKIN_COUNT * 2) {
      emblaApi.scrollTo(snap - SKIN_COUNT, true);
    }
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    emblaApi.on("settle", recenterIfNeeded);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
      emblaApi.off("settle", recenterIfNeeded);
    };
  }, [emblaApi, onSelect, recenterIfNeeded]);

  const activeSkin = useMemo(() => CAROUSEL_SKINS[selectedIndex], [selectedIndex]);

  return (
    <div className="cinema-skins-carousel">
      <div className="shell cinema-skins-carousel__toolbar">
        <div className="cinema-skins-carousel__header">
          <div className="cinema-skins-carousel__status" aria-live="polite">
            <span className="cinema-skins-carousel__status-index">
              {(selectedIndex + 1).toString().padStart(2, "0")}
            </span>
            <span className="cinema-skins-carousel__status-sep" aria-hidden>
              /
            </span>
            <span className="cinema-skins-carousel__status-total">
              {SKIN_COUNT.toString().padStart(2, "0")}
            </span>
            {activeSkin ? (
              <span className="cinema-skins-carousel__status-name">{activeSkin.name}</span>
            ) : null}
          </div>

          <div className="cinema-skins-carousel__nav">
            <button
              type="button"
              className="cinema-skins-carousel__nav-btn"
              onClick={scrollPrev}
              aria-label="Previous skin"
            >
              <CaretLeft weight="bold" />
            </button>
            <button
              type="button"
              className="cinema-skins-carousel__nav-btn"
              onClick={scrollNext}
              aria-label="Next skin"
            >
              <CaretRight weight="bold" />
            </button>
          </div>
        </div>
      </div>

      <div className="cinema-skins-carousel__viewport" ref={emblaRef}>
        <div className="cinema-skins-carousel__track">
          {CAROUSEL_SLIDES.map((item, index) => {
            const demoHref = skinDemoHref(item.id) ?? "#skins";
            const logicalIndex = index % SKIN_COUNT;
            const active = logicalIndex === selectedIndex;

            return (
              <div
                key={`${item.id}-${item.copy}`}
                className={cn(
                  "cinema-skins-carousel__slide",
                  active && "cinema-skins-carousel__slide--active",
                )}
              >
                <Link href={demoHref} className="cinema-portfolio__link">
                  <article
                    className={cn(
                      "cinema-portfolio__card cinema-portfolio__card--carousel",
                      active && "cinema-portfolio__card--active",
                    )}
                  >
                    <div className="cinema-portfolio__meta">
                      <span>
                        {item.category} — {item.year}
                      </span>
                      <span className="cinema-portfolio__badge" aria-hidden>
                        <ArrowUpRight />
                      </span>
                    </div>

                    <div className="cinema-portfolio__stage cinema-portfolio__stage--carousel">
                      <div
                        className={cn(
                          "cinema-portfolio__glow bg-gradient-to-br",
                          item.accent,
                        )}
                        aria-hidden
                      />
                      <SkinPhonePreview
                        skinId={item.id}
                        variant="compact"
                        className="cinema-portfolio__preview cinema-portfolio__preview--carousel"
                      />
                    </div>

                    <div className="cinema-portfolio__bottom cinema-portfolio__bottom--carousel">
                      <h3>{item.name}</h3>
                      <p className="cinema-portfolio__description">{item.description}</p>
                      <div className="cinema-portfolio__tags">
                        {item.tags.map((tag) => (
                          <TagChip key={tag}>{tag}</TagChip>
                        ))}
                      </div>
                    </div>
                  </article>
                </Link>
              </div>
            );
          })}
        </div>
      </div>

      <div className="shell cinema-skins-carousel__footer">
        <div className="cinema-skins-carousel__dots" role="tablist" aria-label="Skin previews">
          {CAROUSEL_SKINS.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={index === selectedIndex}
              aria-label={`Show ${item.name} skin`}
              className={cn(
                "cinema-skins-carousel__dot",
                index === selectedIndex && "cinema-skins-carousel__dot--active",
              )}
              onClick={() => scrollTo(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
