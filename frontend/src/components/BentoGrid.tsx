"use client";

import { BentoCardItem, BentoCardSize, BentoCardTheme } from "@/types/post";

interface BentoGridProps {
  cards: BentoCardItem[];
}

const SIZE_CLASSES: Record<BentoCardSize, string> = {
  small: "col-span-1 row-span-1",
  wide: "col-span-2 row-span-1",
  tall: "col-span-1 row-span-2",
};

const THEME_CLASSES: Record<
  BentoCardTheme,
  { container: string; badge: string; title: string; subtitle: string }
> = {
  neutral: {
    container: "border-neutral-200 bg-neutral-50",
    badge: "bg-neutral-200/80 text-neutral-700",
    title: "text-neutral-900",
    subtitle: "text-neutral-600",
  },
  sky: {
    container: "border-sky-200 bg-gradient-to-br from-sky-50 to-blue-50",
    badge: "bg-sky-100 text-sky-700",
    title: "text-sky-950",
    subtitle: "text-sky-700",
  },
  amber: {
    container: "border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50",
    badge: "bg-amber-100 text-amber-800",
    title: "text-amber-950",
    subtitle: "text-amber-800",
  },
  purple: {
    container: "border-purple-200 bg-gradient-to-br from-purple-50 to-fuchsia-50",
    badge: "bg-purple-100 text-purple-700",
    title: "text-purple-950",
    subtitle: "text-purple-700",
  },
  dark: {
    container: "border-neutral-800 bg-gradient-to-br from-neutral-900 to-neutral-800",
    badge: "bg-white/15 text-neutral-100",
    title: "text-white",
    subtitle: "text-neutral-300",
  },
};

export function BentoGrid({ cards }: BentoGridProps) {
  if (!cards || cards.length === 0) {
    return null;
  }

  return (
    <div className="mt-3.5 grid auto-rows-[minmax(96px,auto)] grid-cols-2 gap-2.5 sm:grid-cols-3">
      {cards.map((card, index) => {
        const sizeClass = SIZE_CLASSES[card.size] ?? SIZE_CLASSES.small;
        const theme = THEME_CLASSES[card.theme] ?? THEME_CLASSES.neutral;

        return (
          <div
            key={`${card.title}-${index}`}
            className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border p-3.5 transition hover:shadow-sm ${sizeClass} ${theme.container}`}
          >
            {card.image_url && (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={card.image_url}
                  alt={card.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 h-full w-full object-cover opacity-20"
                />
              </>
            )}

            <div className="relative z-10 flex items-start justify-between gap-2">
              {card.badge ? (
                <span
                  className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${theme.badge}`}
                >
                  {card.badge}
                </span>
              ) : (
                <span />
              )}
            </div>

            <div className="relative z-10 mt-3">
              <h3 className={`text-sm font-bold leading-snug ${theme.title}`}>{card.title}</h3>
              {card.subtitle && (
                <p className={`mt-1 text-xs leading-relaxed ${theme.subtitle}`}>
                  {card.subtitle}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
