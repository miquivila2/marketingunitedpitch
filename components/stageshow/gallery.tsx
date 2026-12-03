"use client";

import { X } from "lucide-react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { toComponentId, toDomId } from "@/lib/review/spec/ids";
import { ALL_SHOWS, type Panel, type Show } from "./catalog";
import { ShowCarousel } from "./carousel";
import { JourneyRoad } from "./journey-road";
import { PanelIntro } from "./panel-intro";
import { StillContext } from "./kit/reduced-motion";

const MORPH = { type: "spring", bounce: 0.14, visualDuration: 0.42 } as const;

/**
 * What makes a show a card of the review shell (components/review/reviewable.tsx): notes left on it are grouped under
 * it and follow it. Written out rather than with the Reviewable component, whose build check needs literal ids.
 */
const reviewable = (layout: string, show: Show) => ({
  id: toDomId(layout, show.id),
  "data-ob-id": toComponentId(layout, show.id),
  "data-ob-component": show.screen,
});

/** One show on its own page, at its design width. `still` holds the poster (film's `--still`). */
export function StageshowSolo({ id, still }: { id: string; still?: boolean }) {
  const show = ALL_SHOWS.find((s) => s.id === id);
  // Mounted on the client only: film instruments the stage before React hydrates it.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  if (!show) return null;
  return (
    <div className="min-h-dvh bg-canvas p-4">
      <div id="example" className="mx-auto max-w-[720px]">
        {mounted ? (
          <StillContext.Provider value={!!still}>
            <show.Demo />
          </StillContext.Provider>
        ) : null}
      </div>
    </div>
  );
}

/** A show taken out of the grid: it grows from its card to the middle of the screen, over a blurred page. */
function Spotlight({ show, layout, onClose }: { show: Show; layout: string; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    close.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      // One control inside: keep the focus on it.
      if (e.key === "Tab") {
        e.preventDefault();
        close.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      root.style.overflow = overflow;
    };
  }, [onClose]);
  const ratio = show.ratio ?? 720 / 440;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto overscroll-contain p-4 md:p-10" role="dialog" aria-modal="true" aria-labelledby="ss-spot-title">
      <motion.div className="fixed inset-0 bg-canvas/70 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} onClick={onClose} />
      {/* As wide as the screen allows without the stage running past its height. */}
      <div className="relative grid w-full gap-4" style={{ maxWidth: `min(1200px, calc((100dvh - 200px) * ${ratio}))` }}>
        <motion.div layoutId={`show-${show.id}`} transition={MORPH} className="overflow-hidden rounded-2xl shadow-md" data-ss-fill {...reviewable(layout, show)}>
          <show.Demo />
        </motion.div>
        {/* On a phone the title and "Cerrar" come first: the stage can be taller than the screen. */}
        <motion.div className="order-first flex items-start justify-between gap-6 md:order-none" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, delay: 0.12 }}>
          <div className="grid gap-0.5">
            <h2 id="ss-spot-title" className="text-heading">
              {show.screen}
            </h2>
            <p className="text-body text-ink-muted">{show.story}</p>
          </div>
          <button
            ref={close}
            type="button"
            onClick={onClose}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-line bg-surface px-3 py-1.5 text-label text-ink transition-colors hover:bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <X className="size-4" strokeWidth={1.75} aria-hidden />
            Cerrar
          </button>
        </motion.div>
      </div>
    </div>
  );
}

/** A titled run of shows on a gallery page (a panel), or the shows alone when it has no name (the journey). */
export type Group = { id: string; name?: string; story?: string; shows: Show[] };

/**
 * A page of stageshows, each under its step header; click one to see it on its own. `layout` is the review layout the
 * cards are filed under (stable: notes are kept under it). `road` puts the journey road above the first group; a panel
 * group opens with its intro card. `lead` is a line under the title.
 */
export function StageshowGallery({
  title,
  lead,
  layout,
  groups,
  road,
  carousel,
}: {
  title: string;
  lead?: string;
  layout: string;
  groups: (Group | Panel)[];
  road?: boolean;
  carousel?: boolean;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  // The show in front of each group's carousel; the road or the panel's intro card follows it and turns it.
  const [ats, setAts] = useState<Record<string, number>>({});
  const atOf = (group: Group | Panel) => ats[group.id] ?? 0;
  const pickIn = (group: Group | Panel) => (i: number) => setAts((a) => ({ ...a, [group.id]: i }));
  const opener = useRef<HTMLElement | null>(null);
  const open = groups.flatMap((g) => g.shows).find((s) => s.id === openId) ?? null;
  const close = () => {
    setOpenId(null);
    opener.current?.focus();
  };
  const openFrom = (id: string, from: HTMLElement) => {
    opener.current = from;
    setOpenId(id);
  };
  // While a show is out, only that one answers to the review shell: the notes on the others would float over the blur.
  // In the carousel only the show in front does, as the others are behind it.
  const card = (show: Show, front = true) => (
    <motion.div
      layoutId={`show-${show.id}`}
      transition={MORPH}
      role="button"
      tabIndex={0}
      aria-haspopup="dialog"
      aria-label={`Ver ${show.screen} en grande`}
      className="cursor-zoom-in overflow-hidden rounded-2xl outline-offset-4 focus-visible:outline-2 focus-visible:outline-focus"
      style={{ visibility: openId === show.id ? "hidden" : undefined }}
      onClick={(e) => {
        // A script pressing a real control inside the show is not someone asking to open it.
        if (!e.nativeEvent.isTrusted) return;
        openFrom(show.id, e.currentTarget);
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openFrom(show.id, e.currentTarget);
        }
      }}
      {...(open || !front ? {} : reviewable(layout, show))}
    >
      <show.Demo />
    </motion.div>
  );
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-canvas">
        <main className="mx-auto grid max-w-[1520px] gap-12 px-4 py-8 md:px-10 md:py-12" inert={open ? true : undefined}>
          <div className="grid gap-0.5">
            <h1 className="text-title">{title}</h1>
            {lead ? <p className="text-body text-ink-muted md:text-heading md:font-normal">{lead}</p> : null}
          </div>
          {road ? <JourneyRoad onOpen={openFrom} {...(carousel ? { at: atOf(groups[0]), onPick: pickIn(groups[0]) } : {})} /> : null}
          {groups.map((group) => (
            <section key={group.id} className="grid gap-6" aria-label={group.name}>
              {"stops" in group ? (
                <PanelIntro panel={group} onOpen={openFrom} {...(carousel ? { at: atOf(group), onPick: pickIn(group) } : {})} />
              ) : group.name ? (
                <div className="grid gap-0.5">
                  <h2 className="text-heading font-semibold">{group.name}</h2>
                  {group.story ? <p className="text-body text-ink-muted">{group.story}</p> : null}
                </div>
              ) : null}
              {carousel ? (
                <ShowCarousel
                  label={group.name ?? "Pasos del recorrido"}
                  shows={group.shows}
                  at={atOf(group)}
                  onPick={pickIn(group)}
                  header={(show) => <StepHeader show={show} who={"stops" in group ? group.name : undefined} />}
                  renderShow={(show, front) => card(show, front)}
                  autoplay={road}
                  paused={!!open}
                />
              ) : (
                <div className="grid gap-x-8 gap-y-10 xl:grid-cols-2">
                  {group.shows.map((show) => (
                    // Capped at the shows' design width (720), which they stop growing at: the header then starts where the demo does.
                    <figure key={show.id} className="mx-auto grid w-full max-w-[720px] content-start gap-3">
                      <StepHeader show={show} who={"stops" in group ? group.name : undefined} />
                      {card(show)}
                    </figure>
                  ))}
                </div>
              )}
            </section>
          ))}
        </main>
        <AnimatePresence>{open ? <Spotlight key={open.id} show={open} layout={layout} onClose={close} /> : null}</AnimatePresence>
      </div>
    </MotionConfig>
  );
}

// Each demo opens with its step: the number and who does it (the client in its own color), the name, the sentence.
const stepNumber = (show: Show) => show.screen.split(" · ")[0];
const stepName = (show: Show) => show.screen.split(" · ")[1];
const isClient = (show: Show) => show.side === "Cliente";
const sideName = (show: Show) => (isClient(show) ? "Cliente" : "Marketing United");

/** `who` replaces the side's name: a panel's shows say which panel they are in. */
function StepHeader({ show, who }: { show: Show; who?: string }) {
  const client = isClient(show) && !who;
  return (
    <figcaption className="grid gap-1">
      <span className={`flex items-baseline gap-2.5 ${client ? "text-client" : "text-ink"}`}>
        <span className="text-title font-semibold tabular-nums">{stepNumber(show).padStart(2, "0")}</span>
        <span className="text-caption font-semibold tracking-wider uppercase">{who ?? sideName(show)}</span>
      </span>
      <span className="text-heading font-semibold">{stepName(show)}</span>
      <span className="text-body text-ink-muted">{show.story}</span>
    </figcaption>
  );
}
