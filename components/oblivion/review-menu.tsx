"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { BookOpen, Check, Copy, MessageSquarePlus, ThumbsDown, ThumbsUp, X } from "lucide-react";
import MarkingMenu, { type MarkingMenuItem } from "@/components/kokonutui/marking-menu";
import { autoClient, localClient, type ReviewClient, StoreUnavailableError } from "@/lib/review/client";
import { type Box, reviewableAt, reviewableInfo, reviewableRect } from "@/lib/review/dom";
import type { FeedbackPatch, FeedbackRecord, FeedbackTarget, NewFeedback } from "@/lib/review/spec/feedback";
import { parseComponentId, toRelativePoint } from "@/lib/review/spec/ids";
import { SakuraIcon } from "./sakura-icon";
import { cn } from "@/lib/utils";

type ItemId = "feedback" | "like" | "dislike" | "sakura" | "storybook";
const BASE_ITEMS: MarkingMenuItem[] = [
  { id: "feedback", label: "Feedback", icon: MessageSquarePlus },
  { id: "like", label: "Me gusta", icon: ThumbsUp },
  { id: "dislike", label: "No me gusta", icon: ThumbsDown },
  { id: "sakura", label: "Sakura", icon: SakuraIcon },
];
const STORYBOOK_ITEM: MarkingMenuItem = { id: "storybook", label: "Ver en Storybook", icon: BookOpen };

/** Where the next note goes: a record target, without the fields the server fills. */
type Pending = Pick<FeedbackTarget, "anchor" | "path" | "page" | "componentId" | "layoutId" | "areaId" | "component" | "storyId" | "point">;
type Draft = { id: "draft"; target: Pending; recipient: "team" | "sakura" };

/** What the layer is looking at: a NEXORA page, or a story inside the UI Workshop's preview frame. */
type View =
  | { kind: "page"; win: Window; path: string }
  | { kind: "story"; win: Window; inner: HTMLIFrameElement; storyId: string | null };

/** A pin's place in layer coordinates; `box` is what its point is a fraction of (null for page pins). */
type Place = { left: number; top: number; box: Box | null };

/** The story the Storybook manager shows (`?path=/story/<id>`), or null on docs pages. */
const storyFromManager = (win: Window) => {
  try {
    const m = /^\/story\/([^/?#]+)/.exec(new URLSearchParams(win.location.search).get("path") ?? "");
    return m ? decodeURIComponent(m[1]) : null;
  } catch {
    return null;
  }
};

const SHARED = typeof window === "undefined" ? null : autoClient();

/**
 * A note about a whole view, written in the notes panel rather than placed on the page (the quote's PDF and the
 * Paper frame take the pointer themselves, so nothing can be pinned on them). It is a page record at the origin:
 * listed and copied like the rest, never drawn as a pin.
 */
const isGeneral = (t: Pick<FeedbackTarget, "anchor" | "page">) => t.anchor === "page" && !!t.page && t.page.x === 0 && t.page.y === 0;

/**
 * The review layer over one framed page (lib/review/SPEC.md §8). Right click inside the page opens Kokonut UI's
 * marking menu at that spot. Notes attach to the card under the pointer (`data-ob-id`, see `Reviewable`) at the same
 * fraction of its box, so they follow it when the window resizes or the layout changes; outside any card they pin to
 * the page, as before. In the UI Workshop, notes attach to the story on screen. Shift + right click keeps the
 * browser's own menu. The layer is click-through: only the open menu and the pins take the pointer.
 */
export function ReviewLayer({
  frame,
  workshop = false,
  visible,
  onPlaced,
  onCount,
  onOpenStory,
  onlyMine = false,
  onAuthor,
  client: clientProp,
  panel,
  onVisibleChange,
  viewLabel,
  pathLabel,
}: {
  frame: HTMLIFrameElement | null;
  /** The frame is the UI Workshop (Storybook): attach to its preview iframe and anchor notes to stories. */
  workshop?: boolean;
  visible: boolean;
  onPlaced?: () => void;
  /** Notes in this view, and in every view. */
  onCount?: (here: number, total: number) => void;
  onOpenStory?: (storyId: string) => void;
  /** Show only the notes signed with this viewer's invite name ("Solo mías" in Revisar). */
  onlyMine?: boolean;
  /** The viewer's invite name once known, or null when notes stay in this browser (no filter then). */
  onAuthor?: (author: string | null) => void;
  /** Tests and stories pass their own; the shell uses the shared one (API when it lets us write, else this browser). */
  client?: ReviewClient;
  /** Where the notes panel is drawn (the shell's popover under "Revisar"). Null: no panel. */
  panel?: HTMLElement | null;
  /** The panel's switch: show or hide the notes on the page. */
  onVisibleChange?: (visible: boolean) => void;
  /** The name of the view on screen ("Wireframes"), for the panel's own note box. */
  viewLabel?: string;
  /** A route's name in the shell ("/stageshows" → "Demo"), to group notes by where they were left. */
  pathLabel?: (path: string) => string;
}) {
  const surface = useRef<HTMLDivElement>(null);
  const client = useRef<ReviewClient>(clientProp ?? localClient());
  const [records, setRecords] = useState<FeedbackRecord[]>([]);
  const [view, setView] = useState<View | null>(null);
  const [places, setPlaces] = useState<Record<string, Place | null>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [items, setItems] = useState<MarkingMenuItem[]>(BASE_ITEMS);
  const [author, setAuthor] = useState<string | null>(null);
  /** Notes are kept in this browser (no shared store answered, or it refused the write). */
  const [local, setLocal] = useState(true);
  const pending = useRef<Pending | null>(null);
  const viewRef = useRef<View | null>(null);
  const onOpenStoryRef = useRef(onOpenStory);
  useEffect(() => {
    onOpenStoryRef.current = onOpenStory;
  }, [onOpenStory]);

  // Load: the shared client once it has decided between the API and this browser.
  useEffect(() => {
    let live = true;
    (async () => {
      let who: string | null = null;
      if (!clientProp && SHARED) {
        const { client: c, session } = await SHARED;
        client.current = c;
        who = c.mode === "remote" ? (session?.author ?? null) : null;
      }
      const recs = await client.current.list().catch(() => [] as FeedbackRecord[]);
      if (live) {
        setRecords(recs);
        setAuthor(who);
        setLocal(client.current.mode === "local");
      }
    })();
    return () => {
      live = false;
    };
  }, [clientProp]);

  /** Run a write; if the API turns us away, carry on in this browser. */
  const write = useCallback(async <T,>(fn: (c: ReviewClient) => Promise<T>): Promise<T | null> => {
    try {
      return await fn(client.current);
    } catch (e) {
      if (!(e instanceof StoreUnavailableError)) {
        console.error("[review]", (e as Error).message);
        return null;
      }
      client.current = localClient();
      setLocal(true);
      return fn(client.current).catch(() => null);
    }
  }, []);

  // ---------------------------------------------------------------- measuring

  /** Where a target sits in layer coordinates right now, or null when it isn't in this view. */
  const placeOf = useCallback((t: Pending, v: View | null): Place | null => {
    if (!v) return null;
    try {
      if (v.kind === "story") {
        if (t.anchor !== "story" || t.storyId !== v.storyId) return null;
        const r = v.inner.getBoundingClientRect();
        const box = { left: r.left, top: r.top, width: r.width, height: r.height };
        const p = t.point ?? { x: 0.5, y: 0.5 };
        return { left: box.left + p.x * box.width, top: box.top + p.y * box.height, box };
      }
      if (t.anchor === "page") {
        if (t.path !== v.path || !t.page || isGeneral(t)) return null;
        return { left: t.page.x - v.win.scrollX, top: t.page.y - v.win.scrollY, box: null };
      }
      if (t.anchor === "component" && t.componentId) {
        const el = v.win.document.querySelector(`[data-ob-id="${CSS.escape(t.componentId)}"]`);
        const box = el ? reviewableRect(el) : null;
        if (!box || box.width === 0) return null;
        const p = t.point ?? { x: 0.5, y: 0.5 };
        return { left: box.left + p.x * box.width, top: box.top + p.y * box.height, box };
      }
    } catch {
      /* the frame is between documents */
    }
    return null;
  }, []);

  // Layer coordinates are the outer frame's viewport. In the workshop, the preview iframe's rect is already in them
  // (it lives in the outer frame's document), so story places need no extra offset.
  const remeasure = useCallback(() => {
    const v = viewRef.current;
    setPlaces((prev) => {
      const next: Record<string, Place | null> = {};
      let changed = false;
      for (const r of records) {
        const p = placeOf(r.target, v);
        next[r.id] = p;
        const q = prev[r.id];
        if (!q !== !p || (p && q && (Math.abs(p.left - q.left) > 0.5 || Math.abs(p.top - q.top) > 0.5))) changed = true;
      }
      if (Object.keys(prev).length !== records.length) changed = true;
      return changed ? next : prev;
    });
  }, [records, placeOf]);
  const remeasureRef = useRef(remeasure);
  useEffect(() => {
    remeasureRef.current = remeasure;
    remeasure();
  }, [remeasure, view]);

  // ---------------------------------------------------------------- following the frame

  useEffect(() => {
    if (!frame) return;
    let attachedDoc: Document | null = null;
    let win: Window | null = null;
    let raf = 0;
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(() => {
        raf = 0;
        remeasureRef.current();
      });
    };
    // One observer per attached document, made by that document's own window (elements from another realm, or a
    // document still loading, can't be observed from here).
    let ro: ResizeObserver | null = null;

    const onContext = (e: MouseEvent) => {
      const el = surface.current;
      const v = viewRef.current;
      if (!el || !v || e.shiftKey) return; // Shift + right click: the browser's own menu.
      let target: Pending | null = null;
      let story: string | null = null;
      if (v.kind === "story") {
        if (!v.storyId) return; // docs pages: nothing to anchor to
        target = { anchor: "story", path: "/design", page: null, componentId: null, layoutId: null, areaId: null, component: null, storyId: v.storyId, point: toRelativePoint(e.clientX, e.clientY, { left: 0, top: 0, width: v.win.innerWidth, height: v.win.innerHeight }) };
      } else {
        const hit = reviewableAt(e.target);
        const box = hit ? reviewableRect(hit) : null;
        const info = hit ? reviewableInfo(hit) : null;
        const ref = info?.componentId ? parseComponentId(info.componentId) : null;
        if (hit && box && ref && info) {
          story = info.storyId;
          target = { anchor: "component", path: v.path, page: null, componentId: info.componentId, layoutId: ref.layoutId, areaId: ref.areaId, component: info.component, storyId: info.storyId, point: toRelativePoint(e.clientX, e.clientY, box) };
        } else {
          target = { anchor: "page", path: v.path, page: { x: e.clientX + v.win.scrollX, y: e.clientY + v.win.scrollY }, componentId: null, layoutId: null, areaId: null, component: null, storyId: null, point: null };
        }
      }
      e.preventDefault();
      pending.current = target;
      // The ring is built from `items` when it opens: settle them before opening it.
      flushSync(() => setItems(story && onOpenStoryRef.current ? [...BASE_ITEMS, STORYBOOK_ITEM] : BASE_ITEMS));
      const r = el.getBoundingClientRect();
      const off = v.kind === "story" ? v.inner.getBoundingClientRect() : { left: 0, top: 0 };
      // Open the menu right where the page was clicked (the menu's own right-click path, in shell coordinates).
      el.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: r.left + off.left + e.clientX, clientY: r.top + off.top + e.clientY }));
    };

    const detach = () => {
      try {
        win?.removeEventListener("contextmenu", onContext);
        win?.removeEventListener("scroll", kick);
        ro?.disconnect();
      } catch {}
      ro = null;
      win = null;
      attachedDoc = null;
    };

    // Resolve what to listen to. Navigations swap the document behind the same window, so compare documents.
    const sync = () => {
      let next: View | null = null;
      try {
        const outer = frame.contentWindow;
        if (outer) {
          if (workshop) {
            const inner = frame.contentDocument?.getElementById("storybook-preview-iframe") as HTMLIFrameElement | null;
            if (inner?.contentWindow) next = { kind: "story", win: inner.contentWindow, inner, storyId: storyFromManager(outer) };
          } else {
            const pathname = outer.location.pathname; // "srcdoc" for an inline frame (stories)
            next = { kind: "page", win: outer, path: pathname.startsWith("/") ? pathname : `/${pathname}` };
          }
        }
      } catch {
        next = null;
      }
      let doc: Document | null = null;
      try {
        doc = next?.win.document ?? null;
      } catch {}
      if (doc !== attachedDoc) {
        detach();
        if (next && doc) {
          win = next.win;
          attachedDoc = doc;
          win.addEventListener("contextmenu", onContext);
          win.addEventListener("scroll", kick, { passive: true });
          try {
            const RO = (win as Window & typeof globalThis).ResizeObserver;
            if (doc.documentElement && RO) {
              ro = new RO(kick);
              ro.observe(doc.documentElement);
            }
          } catch {
            ro = null; // the interval below still re-measures
          }
        }
      }
      const prev = viewRef.current;
      const same =
        prev && next && prev.kind === next.kind && prev.win === next.win &&
        (prev.kind === "page" ? prev.path === (next as typeof prev).path : prev.storyId === (next as typeof prev).storyId);
      if (!same) {
        viewRef.current = next;
        setView(next);
      }
      kick();
    };

    sync();
    frame.addEventListener("load", sync);
    window.addEventListener("resize", kick);
    // Client-side navigations and late-loading cards don't fire load: check now and then.
    const tick = window.setInterval(sync, 500);
    return () => {
      window.clearInterval(tick);
      window.removeEventListener("resize", kick);
      frame.removeEventListener("load", sync);
      cancelAnimationFrame(raf);
      detach();
      viewRef.current = null;
    };
  }, [frame, workshop]);

  useEffect(() => onAuthor?.(author), [author, onAuthor]);
  const shown = onlyMine && author ? records.filter((r) => r.author === author) : records;
  const viewPath = view?.kind === "page" ? view.path : view ? "/design" : null;
  const here = shown.filter((r) => places[r.id] || (isGeneral(r.target) && r.target.path === viewPath)).length;
  useEffect(() => onCount?.(here, shown.length), [here, shown.length, onCount]);

  // ---------------------------------------------------------------- actions

  const context = (): NewFeedback["context"] => ({ surface: workshop ? "storybook" : "app", url: viewRef.current?.kind === "page" ? viewRef.current.path : "/design", build: process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA ?? null });

  const create = async (input: NewFeedback) => {
    const rec = await write((c) => c.create(input));
    if (rec) setRecords((rs) => [...rs, rec]);
    return rec;
  };

  const onSelect = (item: MarkingMenuItem) => {
    const at = pending.current;
    pending.current = null;
    if (!at) return;
    const id = item.id as ItemId;
    if (id === "storybook") {
      if (at.storyId) onOpenStoryRef.current?.(at.storyId);
      return;
    }
    if (id === "like" || id === "dislike") void create({ kind: "sticker", sticker: id, text: "", target: at, context: context() });
    else {
      setDraft({ id: "draft", target: at, recipient: id === "sakura" ? "sakura" : "team" });
      setEditing("draft");
    }
    onPlaced?.();
  };

  const patch = async (rec: FeedbackRecord, p: FeedbackPatch) => {
    setRecords((rs) => rs.map((r) => (r.id === rec.id ? { ...r, ...("text" in p ? { text: p.text } : {}), target: { ...r.target, ...("point" in p ? { point: p.point } : {}), ...("page" in p ? { page: p.page } : {}) } } : r)));
    const next = await write((c) => c.patch(rec, p));
    if (next) setRecords((rs) => rs.map((r) => (r.id === rec.id ? next : r)));
  };
  const remove = async (rec: FeedbackRecord) => {
    setRecords((rs) => rs.filter((r) => r.id !== rec.id));
    await write((c) => c.remove(rec));
  };

  /** A drag of (dx, dy) layer px: a new fraction of the same box, or new page pixels. */
  const moved = (rec: FeedbackRecord, at: Place, dx: number, dy: number): FeedbackPatch => {
    if (!at.box) return { page: { x: Math.max(0, (rec.target.page?.x ?? 0) + dx), y: Math.max(0, (rec.target.page?.y ?? 0) + dy) } };
    return { point: toRelativePoint(at.left + dx, at.top + dy, at.box) };
  };

  const draftPlace = draft ? placeOf(draft.target, view) : null;
  /** A note about the whole view, from the panel. */
  const addGeneral = (text: string) => {
    if (!viewPath) return;
    void create({ kind: "comment", text, recipient: "team", target: { anchor: "page", path: viewPath, page: { x: 0, y: 0 } }, context: context() });
  };

  return (
    <div className="nx-review-layer" aria-label="Notas de revisión">
      <MarkingMenu items={items} onSelect={onSelect} menuLabel="Revisión" triggerLabel="Menú de revisión" className="absolute inset-0 h-full rounded-none border-0 bg-transparent dark:bg-transparent">
        <span ref={(el) => void (surface.current = el?.parentElement as HTMLDivElement | null)} className="sr-only">
          Haz clic derecho en la página para dejar feedback, una pregunta a Sakura o un sticker.
        </span>
      </MarkingMenu>
      {visible
        ? shown.map((r) => {
            const at = places[r.id];
            if (!at) return null;
            return (
              <Pin
                key={r.id}
                kind={kindOf(r)}
                where={r.target.component}
                text={r.text}
                left={at.left}
                top={at.top}
                editing={editing === r.id}
                onEdit={() => setEditing(r.id)}
                onSave={(text) => {
                  setEditing(null);
                  if (!text.trim()) void remove(r);
                  else if (text.trim() !== r.text) void patch(r, { text: text.trim() });
                }}
                onCancel={() => setEditing(null)}
                onMove={(dx, dy) => void patch(r, moved(r, at, dx, dy))}
                onRemove={() => void remove(r)}
              />
            );
          })
        : null}
      {draft && draftPlace ? (
        <Pin
          kind={draft.recipient === "sakura" ? "sakura" : "feedback"}
          where={draft.target.component}
          text=""
          left={draftPlace.left}
          top={draftPlace.top}
          editing
          onEdit={() => {}}
          onSave={(text) => {
            const d = draft;
            setDraft(null);
            setEditing(null);
            if (text.trim()) void create({ kind: "comment", text: text.trim(), recipient: d.recipient, target: d.target, context: context() });
          }}
          onCancel={() => {
            setDraft(null);
            setEditing(null);
          }}
          onMove={(dx, dy) => setDraft((d) => (d ? { ...d, target: { ...d.target, ...(draftPlace.box ? { point: toRelativePoint(draftPlace.left + dx, draftPlace.top + dy, draftPlace.box) } : { page: { x: (d.target.page?.x ?? 0) + dx, y: (d.target.page?.y ?? 0) + dy } }) } } : d))}
          onRemove={() => {
            setDraft(null);
            setEditing(null);
          }}
        />
      ) : null}
      {panel
        ? createPortal(
            <NotesPanel records={shown} local={local} visible={visible} onVisibleChange={onVisibleChange} viewLabel={viewLabel} canAdd={!!viewPath} onAdd={addGeneral} onRemove={(r) => void remove(r)} pathLabel={pathLabel} />,
            panel,
          )
        : null}
    </div>
  );
}

type PinKind = "feedback" | "sakura" | "like" | "dislike";
const kindOf = (r: FeedbackRecord): PinKind => (r.kind === "sticker" ? (r.sticker === "dislike" ? "dislike" : "like") : r.recipient === "sakura" ? "sakura" : "feedback");

const META: Record<PinKind, { label: string; badge: string }> = {
  feedback: { label: "Feedback", badge: "nx-pin--feedback" },
  sakura: { label: "Para Sakura", badge: "nx-pin--sakura" },
  like: { label: "Me gusta", badge: "nx-pin--like" },
  dislike: { label: "No me gusta", badge: "nx-pin--dislike" },
};

/** One note or sticker at its place; drag its pin (or the note) to move it. */
function Pin({ kind, where, text, left, top, editing, onEdit, onSave, onCancel, onMove, onRemove }: {
  kind: PinKind;
  /** The card the note sits on ("02 · Resumen"), shown while writing. */
  where?: string | null;
  text: string;
  left: number;
  top: number;
  editing: boolean;
  onEdit: () => void;
  onSave: (text: string) => void;
  onCancel: () => void;
  onMove: (dx: number, dy: number) => void;
  onRemove: () => void;
}) {
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const start = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const sticker = kind === "like" || kind === "dislike";
  const Icon = kind === "like" ? ThumbsUp : kind === "dislike" ? ThumbsDown : kind === "sakura" ? SakuraIcon : MessageSquarePlus;

  const down = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("textarea,button,.nx-note")) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    start.current = { x: e.clientX, y: e.clientY, moved: false };
  };
  const move = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (!s.moved && Math.hypot(dx, dy) < 3) return;
    s.moved = true;
    setDrag({ x: dx, y: dy });
  };
  const up = () => {
    const s = start.current;
    start.current = null;
    if (s?.moved && drag) onMove(drag.x, drag.y);
    else if (!sticker && !editing) onEdit();
    setDrag(null);
  };

  return (
    <div
      className={cn("nx-pin", META[kind].badge, sticker && "nx-pin--sticker", drag && "is-dragging")}
      style={{ left: left + (drag?.x ?? 0), top: top + (drag?.y ?? 0) }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      role="group"
      aria-label={`${META[kind].label}${text ? `: ${text}` : ""}`}
    >
      <span className="nx-pin__dot" aria-hidden>
        <Icon className="size-3.5" strokeWidth={2} />
      </span>
      {sticker ? null : editing ? (
        <NoteEditor initial={text} label={META[kind].label} where={where} placeholder={kind === "sakura" ? "Pregúntale a Sakura…" : "Escribe tu feedback…"} onSave={onSave} onCancel={onCancel} />
      ) : (
        <p className="nx-pin__text">{text}</p>
      )}
      <button type="button" className="nx-pin__remove" onClick={onRemove} aria-label={`Quitar ${META[kind].label.toLowerCase()}`}>
        <X className="size-3" strokeWidth={2} />
      </button>
    </div>
  );
}

/** Type and press Enter to save (Shift+Enter for a new line); Escape cancels. A small card: what it is, where it goes, the text, and how to save. */
function NoteEditor({ initial, label, where, placeholder, onSave, onCancel }: { initial: string; label: string; where?: string | null; placeholder: string; onSave: (text: string) => void; onCancel: () => void }) {
  const [text, setText] = useState(initial);
  const ref = useRef<HTMLTextAreaElement>(null);
  const card = useRef<HTMLDivElement>(null);
  // Focus once the click that placed the note has settled (it lands in the page under the closing menu).
  useEffect(() => {
    const t = window.setTimeout(() => ref.current?.focus(), 60);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div
      ref={card}
      className="nx-note"
      onBlur={(e) => {
        // Clicking away saves what was typed; an empty note stays open until Escape or the next note.
        if (!card.current?.contains(e.relatedTarget as Node | null) && text.trim()) onSave(text);
      }}
    >
      <div className="nx-note__head">
        <span className="nx-note__label">{label}</span>
        {where ? <span className="nx-note__where">{where}</span> : null}
      </div>
      <textarea
        ref={ref}
        className="nx-note__input"
        value={text}
        rows={Math.min(6, Math.max(2, text.split("\n").length))}
        placeholder={placeholder}
        aria-label={placeholder}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            onSave(text);
          } else if (e.key === "Escape") {
            e.preventDefault();
            onCancel();
          }
        }}
      />
      <div className="nx-note__foot">
        <span className="nx-note__hint">Enter guarda · Esc cancela</span>
        <button type="button" className="nx-note__btn" onClick={onCancel}>
          Cancelar
        </button>
        <button type="button" className="nx-note__btn nx-note__btn--primary" disabled={!text.trim()} onClick={() => onSave(text)}>
          Guardar
        </button>
      </div>
    </div>
  );
}

/** Where a note was left, as the panel names it: the shell's tab, then the card or story. */
function groupOf(r: FeedbackRecord, pathLabel?: (path: string) => string) {
  const path = r.target.path ?? (r.target.anchor === "story" ? "/design" : "/");
  const base = pathLabel?.(path) ?? path;
  const part = r.target.component ?? r.target.areaId ?? r.target.storyId;
  return part ? `${base} · ${part}` : base;
}

/** Every note as plain text, grouped by place, ready to paste into a message. Pure, for the copy button. */
export function notesAsText(records: FeedbackRecord[], pathLabel?: (path: string) => string) {
  const groups = new Map<string, FeedbackRecord[]>();
  for (const r of records) groups.set(groupOf(r, pathLabel), [...(groups.get(groupOf(r, pathLabel)) ?? []), r]);
  const out: string[] = ["Feedback · Marketing United"];
  for (const [name, recs] of groups) {
    out.push("", name);
    for (const r of recs) out.push(`- ${META[kindOf(r)].label}${r.text ? `: ${r.text}` : ""}`);
  }
  return out.join("\n");
}

/**
 * The notes panel under "Revisar": every saved note grouped by where it was left, a switch to show them on the
 * page, a box to add one about the view on screen, and a button that copies them all.
 */
export function NotesPanel({ records, local, visible, onVisibleChange, viewLabel, canAdd, onAdd, onRemove, pathLabel }: {
  records: FeedbackRecord[];
  /** Notes live in this browser (no shared store). */
  local: boolean;
  visible: boolean;
  onVisibleChange?: (visible: boolean) => void;
  viewLabel?: string;
  canAdd: boolean;
  onAdd: (text: string) => void;
  onRemove: (r: FeedbackRecord) => void;
  pathLabel?: (path: string) => string;
}) {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const groups = new Map<string, FeedbackRecord[]>();
  for (const r of records) groups.set(groupOf(r, pathLabel), [...(groups.get(groupOf(r, pathLabel)) ?? []), r]);
  const add = () => {
    if (!text.trim()) return;
    onAdd(text.trim());
    setText("");
  };
  const copy = async () => {
    const all = notesAsText(records, pathLabel);
    try {
      await navigator.clipboard.writeText(all);
    } catch {
      // No clipboard permission (an insecure origin): select-and-copy through a hidden field.
      const ta = document.createElement("textarea");
      ta.value = all;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  return (
    <section className="nx-notes" aria-label="Feedback guardado">
      <header className="nx-notes__head">
        <span className="nx-notes__title">
          Feedback
          <span className="nx-notes__count">
            {records.length} {records.length === 1 ? "nota" : "notas"}
            {local ? " · en este navegador" : ""}
          </span>
        </span>
        <label className="nx-notes__switch">
          <input type="checkbox" role="switch" checked={visible} onChange={(e) => onVisibleChange?.(e.target.checked)} />
          <span aria-hidden />
          Ver en la página
        </label>
      </header>
      {canAdd ? (
        <div className="nx-notes__add">
          <textarea
            className="nx-note__input"
            rows={2}
            value={text}
            placeholder={viewLabel ? `Feedback sobre ${viewLabel}…` : "Escribe tu feedback…"}
            aria-label={viewLabel ? `Feedback sobre ${viewLabel}` : "Escribe tu feedback"}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                add();
              }
            }}
          />
          <button type="button" className="nx-note__btn nx-note__btn--primary" disabled={!text.trim()} onClick={add}>
            Agregar
          </button>
        </div>
      ) : null}
      <div className="nx-notes__list">
        {records.length ? (
          [...groups].map(([name, recs]) => (
            <div key={name} className="nx-notes__group">
              <h3>{name}</h3>
              <ul>
                {recs.map((r) => {
                  const kind = kindOf(r);
                  const Icon = kind === "like" ? ThumbsUp : kind === "dislike" ? ThumbsDown : kind === "sakura" ? SakuraIcon : MessageSquarePlus;
                  return (
                    <li key={r.id} className={cn("nx-notes__item", META[kind].badge)}>
                      <span className="nx-pin__dot" aria-hidden>
                        <Icon className="size-3" strokeWidth={2} />
                      </span>
                      <p>{r.text || META[kind].label}</p>
                      <button type="button" className="nx-notes__remove" onClick={() => onRemove(r)} aria-label={`Quitar ${META[kind].label.toLowerCase()}`}>
                        <X className="size-3" strokeWidth={2} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        ) : (
          <p className="nx-notes__empty">Todavía no hay notas. Clic derecho en la página para dejar una.</p>
        )}
      </div>
      <footer className="nx-notes__foot">
        <button type="button" className="nx-note__btn" disabled={!records.length} onClick={() => void copy()}>
          {copied ? <Check className="size-3.5" strokeWidth={2} aria-hidden /> : <Copy className="size-3.5" strokeWidth={2} aria-hidden />}
          {copied ? "Copiado" : "Copiar todo"}
        </button>
      </footer>
    </section>
  );
}
