import type * as React from 'react';

export type IconName = 'plus' | 'minus' | 'check' | 'copy' | 'warning' | 'search' | 'chevron-down' | 'chevron-right' | 'clock' | 'spinner' | 'close';
export interface Option { value: string; label: React.ReactNode }

/* Actions & selection */
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary = the next meaningful step; brand = the main conversion event only. Default 'secondary'. */
  variant?: 'primary' | 'secondary' | 'ghost' | 'brand';
  /** 28 / 36 / 44px. Default 'md'. */
  size?: 'sm' | 'md' | 'lg';
  /** Shows the spinner, keeps the width, sets aria-busy. */
  loading?: boolean;
  iconStart?: IconName;
}
export declare function Button(props: ButtonProps): React.ReactElement;
export interface IconButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { icon: IconName; /** Required accessible name and hover title. */ label: string }
export declare function IconButton(props: IconButtonProps): React.ReactElement;
export interface CheckboxProps { label?: React.ReactNode; checked?: boolean; defaultChecked?: boolean; indeterminate?: boolean; disabled?: boolean; onChange?: (checked: boolean) => void }
export declare function Checkbox(props: CheckboxProps): React.ReactElement;
export interface RadioProps { label?: string; name?: string; options: Option[]; value?: string; defaultValue?: string; onChange?: (value: string) => void }
export declare function Radio(props: RadioProps): React.ReactElement;
export interface SwitchProps { label?: React.ReactNode; checked?: boolean; defaultChecked?: boolean; disabled?: boolean; onChange?: (checked: boolean) => void }
export declare function Switch(props: SwitchProps): React.ReactElement;
export interface SegmentedControlProps { label?: string; options: Option[]; value?: string; defaultValue?: string; onChange?: (value: string) => void }
export declare function SegmentedControl(props: SegmentedControlProps): React.ReactElement;
export interface SliderProps { label: string; min?: number; max?: number; step?: number; value?: number; defaultValue?: number; width?: number; format?: (value: number) => string; onChange?: (value: number) => void }
export declare function Slider(props: SliderProps): React.ReactElement;
export interface BadgeProps { /** agent = Sakura, verified = Sage, attention = Ember (adds the warning icon). Default 'neutral'. */ tone?: 'neutral' | 'agent' | 'verified' | 'attention'; children?: React.ReactNode; className?: string }
export declare function Badge(props: BadgeProps): React.ReactElement;

/* Forms & input */
export interface TextFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label?: React.ReactNode; hint?: React.ReactNode;
  /** Shows the invalid border and an Ember message with the warning icon. */
  error?: React.ReactNode;
  /** Mono prefix inside the field, e.g. "https://". */
  prefix?: string; iconStart?: IconName; shortcut?: string; width?: number | string;
}
export declare function TextField(props: TextFieldProps): React.ReactElement;
export interface NumberStepperProps { label?: string; hint?: string; min?: number; max?: number; value?: number; defaultValue?: number; pad?: number; width?: number; onChange?: (value: number) => void }
export declare function NumberStepper(props: NumberStepperProps): React.ReactElement;
export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> { label?: string; hint?: string; options: (string | Option)[]; width?: number | string }
export declare function Select(props: SelectProps): React.ReactElement;
export interface ComboboxProps { label?: string; options: string[]; placeholder?: string; defaultQuery?: string; defaultValue?: string; defaultOpen?: boolean; width?: number; onChange?: (value: string) => void }
export declare function Combobox(props: ComboboxProps): React.ReactElement;
export interface MultiSelectProps { label?: string; hint?: string; value?: string[]; defaultValue?: string[]; width?: number; onChange?: (value: string[]) => void }
export declare function MultiSelect(props: MultiSelectProps): React.ReactElement;
export interface TextAreaProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> { label?: string; hint?: string; maxLength?: number; value?: string; defaultValue?: string; onChange?: (value: string) => void }
export declare function TextArea(props: TextAreaProps): React.ReactElement;
export interface FileUploadProps { title?: string; hint?: string; accept?: string; onFiles?: (files: FileList) => void }
export declare function FileUpload(props: FileUploadProps): React.ReactElement;

/* Navigation & data */
export interface BreadcrumbsProps { items: { label: React.ReactNode; href?: string }[] }
export declare function Breadcrumbs(props: BreadcrumbsProps): React.ReactElement;
export interface TabsItem {
  id: string;
  label: React.ReactNode;
  /** The panel shown while this tab is active. */
  content?: React.ReactNode;
  /** An IconName, or your own node (16px, currentColor). */
  icon?: IconName | React.ReactNode;
  /** Skipped by arrow keys; cannot be selected or dragged. */
  disabled?: boolean;
}
export interface TabsClassNames { root?: string; rail?: string; tab?: string; activeTab?: string; icon?: string; label?: string; close?: string; content?: string }
export interface TabsProps {
  /** The tabs, in order. Same shape as beUI's MorphingTabsItem. */
  items?: TabsItem[];
  /** Legacy shape, still accepted: { value, label, content }. Ignored when `items` is given. */
  tabs?: { value: string; label: React.ReactNode; content?: React.ReactNode; icon?: IconName | React.ReactNode; disabled?: boolean }[];
  /** Controlled selection (an item id). null = no tab active: the panel stays, the tongue folds away. */
  value?: string | null;
  /** Uncontrolled initial selection. Default: the first enabled tab. */
  defaultValue?: string | null;
  onValueChange?: (id: string | null) => void;
  /** Legacy alias of onValueChange. */
  onChange?: (id: string | null) => void;
  /** Fires once after a drag settles (320ms) or at once after an Alt+Arrow move, with every id in the new order. Passing it turns reordering on. */
  onOrderChange?: (ids: string[]) => void;
  /** Force reordering on or off. Default: on when onOrderChange is given. */
  reorderable?: boolean;
  /** Shows a close button on every tab and lets Delete / Backspace close the focused tab. Remove the item in response; if it was active, the nearest neighbour (right, then left) is selected for you. */
  onClose?: (id: string) => void;
  /** Accessible name of the tablist. Default 'Tabs'. */
  ariaLabel?: string;
  /** Default: the enclosing MorphShell's theme, else <html data-theme>, else 'day'. */
  theme?: 'night' | 'day';
  /** landscape = the shell's own panel recipe (Night / Day Landscape); software = the software pair (Graphite / Frost). Default: 'software' inside a MorphShell, so it reads against the shell's landscape; 'landscape' elsewhere. */
  surface?: 'landscape' | 'software';
  /** Fill the container's height: the panel stretches below the rail (for an embedded page, say) instead of fitting its content. */
  fill?: boolean;
  /** Where the tabs sit on the rail: 'start' (default) or 'end' (right). */
  align?: 'start' | 'end';
  /** Content for items without `content`: children with data-tab="<item id>" (for markup that cannot put a node in an item). */
  children?: React.ReactNode;
  /** Rail height in px. Default 40. */
  height?: number;
  /** Panel corner radius in px. Default 12 (radius-xl). The tab's own corners are 8 with 6px fillets into the panel. */
  radius?: number;
  /** Rim stroke width in px (0 hides it). Default 1. */
  rim?: number;
  /** Rim opacity 0–1. Default 0.4. */
  rimOpacity?: number;
  className?: string;
  /** Slot overrides, as in beUI: root, rail, tab, activeTab, icon, label, close, content. */
  classNames?: TabsClassNames;
  style?: React.CSSProperties;
}
/** Morphing tabs: the active tab and its panel are one clipped shape, cut like the MorphShell and sprung between tabs. */
export declare function Tabs(props: TabsProps): React.ReactElement;
/** Alias of Tabs, under beUI's name. */
export declare const MorphingTabs: typeof Tabs;
export interface NavListProps { label?: string; items: { value: string; label: React.ReactNode; icon?: IconName; count?: React.ReactNode; href?: string }[]; value?: string; onChange?: (value: string) => void }
export declare function NavList(props: NavListProps): React.ReactElement;
export interface MenuProps { label?: string; items: { label: React.ReactNode; shortcut?: string; chevron?: boolean; separator?: boolean; onSelect?: () => void }[] }
export declare function Menu(props: MenuProps): React.ReactElement;
export interface PaginationProps { page: number; pages: number; maxShown?: number; summary?: React.ReactNode; onChange?: (page: number) => void }
export declare function Pagination(props: PaginationProps): React.ReactElement;
export interface AvatarProps { name?: string; initials?: string; /** agent = Sakura, for agent identities only. */ tone?: 'neutral' | 'agent' }
export declare function Avatar(props: AvatarProps): React.ReactElement;
export interface KeyValueProps { items: { label: React.ReactNode; value: React.ReactNode }[] }
export declare function KeyValue(props: KeyValueProps): React.ReactElement;
export interface TableColumn<Row = any> { key: string; label: React.ReactNode; width?: number | string; align?: 'left' | 'right' | 'center'; mono?: boolean; render?: (row: Row) => React.ReactNode }
export interface TableProps<Row = any> { caption?: string; columns: TableColumn<Row>[]; rows: Row[] }
export declare function Table(props: TableProps): React.ReactElement;
export interface AccordionProps { items: { title: React.ReactNode; content?: React.ReactNode; defaultOpen?: boolean }[] }
export declare function Accordion(props: AccordionProps): React.ReactElement;
export interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {}
export declare function Link(props: LinkProps): React.ReactElement;
export interface KbdProps { children?: React.ReactNode }
export declare function Kbd(props: KbdProps): React.ReactElement;

/* Feedback & overlays */
export interface NoticeProps { title: React.ReactNode; children?: React.ReactNode; /** Recovery action, usually a secondary Button. */ action?: React.ReactNode; role?: 'alert' | 'status' }
export declare function Notice(props: NoticeProps): React.ReactElement;
export interface ToastProps { title: React.ReactNode; children?: React.ReactNode; icon?: IconName; actionLabel?: string; onAction?: () => void }
export declare function Toast(props: ToastProps): React.ReactElement;
export interface ProgressProps { label: string; value: number; hint?: React.ReactNode }
export declare function Progress(props: ProgressProps): React.ReactElement;
export interface SpinnerProps { label?: string }
export declare function Spinner(props: SpinnerProps): React.ReactElement;
export interface SkeletonProps { /** Bar widths in percent. Default [100, 75, 45]. */ lines?: number[] }
export declare function Skeleton(props: SkeletonProps): React.ReactElement;
export interface EmptyStateProps { title: React.ReactNode; children?: React.ReactNode; action?: React.ReactNode }
export declare function EmptyState(props: EmptyStateProps): React.ReactElement;
export interface TooltipProps { content: React.ReactNode; defaultOpen?: boolean; children: React.ReactElement }
export declare function Tooltip(props: TooltipProps): React.ReactElement;
export interface PopoverProps { title: React.ReactNode; children?: React.ReactNode; action?: React.ReactNode; onClose?: () => void }
export declare function Popover(props: PopoverProps): React.ReactElement;
export interface DialogProps { title: React.ReactNode; children?: React.ReactNode; actions?: React.ReactNode; onClose?: () => void; modal?: boolean; role?: 'dialog' | 'alertdialog' }
export declare function Dialog(props: DialogProps): React.ReactElement;
export interface DrawerProps { title: React.ReactNode; children?: React.ReactNode; onClose?: () => void }
export declare function Drawer(props: DrawerProps): React.ReactElement;
export interface CodeWellProps { lines: (string | { text: string; tone?: 'agent' })[] }
export declare function CodeWell(props: CodeWellProps): React.ReactElement;
export interface CommandMenuProps { label?: string; placeholder?: string; autoFocus?: boolean; items: { label: string; shortcut?: string; icon?: IconName; onSelect?: () => void }[]; onClose?: () => void }
export declare function CommandMenu(props: CommandMenuProps): React.ReactElement;

/* Brand */
export interface LogoProps { /** Default 'lockup': wordmark + tilted 48px mark. */ variant?: 'lockup' | 'mark' | 'wordmark'; size?: number }
export declare function Logo(props: LogoProps): React.ReactElement;
export interface IconProps { name: IconName; size?: number; label?: string; className?: string }
export declare function Icon(props: IconProps): React.ReactElement;

/* Pipeline, account and material */
export type NodeKind = 'automatic' | 'you' | 'customer' | 'data' | 'artifact' | 'branch';
export type NodeState = 'idle' | 'live' | 'needs' | 'done' | 'held' | 'returns';
export interface PipelineNodeProps { kind?: NodeKind; state?: NodeState; title: string; meta?: string; className?: string; onOpen?: () => void }
export declare function PipelineNode(props: PipelineNodeProps): React.ReactElement;
export interface ProfileMenuProps { name: string; email: string; initials?: string; language?: 'ES' | 'EN'; onLanguage?: (value: 'ES' | 'EN') => void; onProfile?: () => void; onSignOut?: () => void; placement?: 'up' | 'down'; defaultOpen?: boolean }
export declare function ProfileMenu(props: ProfileMenuProps): React.ReactElement;
export interface ProfilePanelProps { email: string; pendingEmail?: string; wrongCurrent?: boolean; mismatch?: boolean; passwordChanged?: boolean; initials?: string; onClose?: () => void }
export declare function ProfilePanel(props: ProfilePanelProps): React.ReactElement;
export interface GlassPanelProps {
  /** chrome = floating nav, dialogs, command bars; card = a detail panel on a textured ground. The five Oblivion glass styles
   *  (6px, 11px blur, 22px inset glow): hero = Paper 72% with a 1px black top edge; night = Void 72% over the Night Landscape;
   *  day = Canvas 72% over the Day Landscape; night-software = Graphite 72%; day-software = Frost 72%. Default 'card'. */
  variant?: 'chrome' | 'card' | 'hero' | 'night' | 'day' | 'night-software' | 'day-software';
  className?: string; style?: React.CSSProperties; children?: React.ReactNode;
}
export declare function GlassPanel(props: GlassPanelProps): React.ReactElement;

/* Shell */
export type MorphLayout = 'desktop' | 'tablet' | 'phone';
/** Where the header (logo) pocket sits: the corner notch, a tab at the middle of the top or bottom edge, or a notch in the middle of a side (it then takes that edge from side pockets and the dock). */
export type MorphHeaderPosition = 'top-left' | 'top-center' | 'bottom-center' | 'left' | 'right';
export interface MorphLayoutSpec {
  /** Ground margin around the panel, px. Desktop 11 · tablet 10 · phone 8. */
  margin?: number;
  /** Outer panel corner radius, px. Pocket corners are this × the pocket scale. Desktop 28 · tablet 22 · phone 18. */
  radius?: number;
  /** Header pocket at rest: 'mark' 96×72 (the crescent) or 'lockup' 340×88 (OBLIVION + crescent), at scale 1. false removes it: the corner is plain and the shell has no logo link. */
  header?: 'mark' | 'lockup' | false;
  /** Footer (Sakura) pocket: 'mark' 96×72, 'compact' 176×104, 'expanded' 400×268, at scale 1. false removes it. */
  footer?: 'mark' | 'compact' | 'expanded' | false;
  /** Left side pocket, notched into the left edge: 'mark' 72×96 · 'compact' 104×176 · 'expanded' 268×400 (depth × length, at scale 1). false (default) = no pocket. */
  left?: 'mark' | 'compact' | 'expanded' | false;
  /** Right side pocket, same sizes. false (default) = no pocket. */
  right?: 'mark' | 'compact' | 'expanded' | false;
  /** Where the left / right pocket sits along its edge: 'start' (top), 'center' (default) or 'end' (bottom), kept clear of the corner pockets. */
  leftAlign?: 'start' | 'center' | 'end';
  rightAlign?: 'start' | 'center' | 'end';
  /** One scale for both pockets: xs 0.5 · sm 0.75 · md 1 · lg 1.25 · xl 1.5. Shrinks further, never grows, so pockets always fit. */
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  /** Where the header pocket sits in this layout. The shell's `headerPosition` prop wins over it. */
  headerPosition?: MorphHeaderPosition;
}
export interface MorphFooterContext { variant: 'mark' | 'compact' | 'expanded'; width: number; height: number; scale: number; theme: 'night' | 'day'; layout: MorphLayout }
/** A space in the shell's dock. `icon`: one of the dock glyphs ('home' | 'threads' | 'history' | 'library' | 'agents' | 'apps' | 'data' | 'settings' | 'dot'), any node, or omitted (picked from the label by keyword). */
export interface MorphDockItem { id?: string; label: string; icon?: React.ReactNode | 'home' | 'threads' | 'history' | 'library' | 'agents' | 'apps' | 'data' | 'settings' | 'dot' }
export interface MorphDock {
  /** The spaces, as items or labels (a comma list works in markup). Each icon opens that space's sidebar. */
  items: Array<MorphDockItem | string> | string;
  /** The edge the dock is notched into. Default 'left' (under the header). */
  edge?: 'left' | 'right';
  /** Where it sits along the edge: 'start' (default: just below the header on the left, the top on the right), 'center', 'end', or a y in px from the panel's top. Always kept a fillet clear of the corner pockets. */
  align?: 'start' | 'center' | 'end' | number;
  /** Icon button size, px. The dock's depth is iconSize + 2 × padding and its length fits every icon. Default 32. */
  iconSize?: number;
  /** Gap between icons, px. Default 4. */
  gap?: number;
  /** Padding inside the dock, px. Default 7. */
  padding?: number;
  /** The dock's own corner radius, px. Default: the shell's pocket radius, clamped to what the dock's size allows. */
  radius?: number;
  /** Accessible name of the dock's nav. Default 'Spaces'. */
  label?: string;
}
export interface MorphSidebar {
  /** 'glass' (default): liquid glass inside the panel, wall to wall on the dock's side, every pocket cut out on top of it; pinned, the header widens to the sidebar and shows the lockup. 'crack': the dock's own pocket widens and deepens into the sidebar, which sits on the ground. */
  expansion?: 'glass' | 'crack';
  /** Sidebar width beside the dock, px. Default 232. */
  width?: number;
  /** Crack only: how deep the cut runs from the dock's top, px. Default 420 (clamped to the edge). Glass always runs wall to wall. */
  height?: number;
  /** Hover before an icon opens its sidebar, ms. Default 80. */
  openDelay?: number;
  /** The sidebar button, in the gap between the header pocket and the dock (inside the panel). It is the only control that pins: hover peeks, a click pins, a second click collapses. Default true. */
  toggle?: boolean;
  /** Delay before a hover-opened sidebar closes once the pointer leaves the dock and sidebar, ms. Default 260. */
  closeDelay?: number;
}
export interface MorphSidebarContext { space: { id: string; label: string }; state: 'open' | 'pinned' | 'collapsed'; pinned: boolean; close: () => void; pin: () => void }
export interface MorphShellProps {
  /** Night = void margin over the Night Landscape; day = canvas margin over the Day Landscape. Default 'night'. */
  theme?: 'night' | 'day';
  /** 'auto' (default) picks from the shell's own measured width against `breakpoints`. */
  layout?: 'auto' | MorphLayout;
  /** [phone→tablet, tablet→desktop] widths in px. Default [640, 1024]. */
  breakpoints?: [number, number];
  /** Per-layout overrides, merged over the defaults. */
  layouts?: Partial<Record<MorphLayout, MorphLayoutSpec>>;
  /** 'fill' (default): fills its parent, which must have a size. 'viewport': fixed to the window. */
  fit?: 'fill' | 'viewport';
  /** Rim stroke width in px (0 hides it). Default 1. */
  rim?: number;
  /** Rim opacity 0–1. Default 0.4. */
  rimOpacity?: number;
  /** Where the header (logo) pocket sits. Default 'top-left'. Centred positions widen from their centre on the swap; side positions deepen into the panel. Only 'top-left' widens to the sidebar's width when a glass sidebar is pinned. */
  headerPosition?: MorphHeaderPosition;
  /** @deprecated Use headerPosition. 'center' = 'top-center'. */
  headerAlign?: 'start' | 'center';
  /** Hover or focus on the header swaps mark ↔ lockup and the cut morphs with it. Default true. */
  swap?: boolean;
  /** Pocket switches. A value here wins over `layouts` in every layout: false turns that pocket off, a size forces it on. Left unset, each layout decides (header and footer on, side pockets off; a side pocket that is given content turns on as 'compact'). With the header off there is no logo link, so give the page its own way home. */
  pockets?: Pick<MorphLayoutSpec, 'header' | 'footer' | 'left' | 'right' | 'leftAlign' | 'rightAlign'>;
  /** Turns the panel's conic ground once every 90s (the same animation as .ob-ground--drift). Still under prefers-reduced-motion. Default false. */
  drift?: boolean;
  /** Duration of the swap, the pocket and the cut, ms. Default 560 (ease-in-out-soft). */
  motion?: number;
  /** Logo link. Default '/'. */
  href?: string;
  /** Accessible name of the logo link. Default 'Oblivion home'. */
  label?: string;
  newTab?: boolean;
  /** Sakura's presence for the footer pocket, or a function given the pocket's size. In markup that cannot pass a node,
   *  put it in a child element with slot="footer" instead: it fills the pocket, and --ob-morph-scale on the root gives the pocket scale. */
  footer?: React.ReactNode | ((ctx: MorphFooterContext) => React.ReactNode);
  /** Content for the left and right side pockets: a node, or a function given the pocket (same context as `footer`). In markup that cannot pass a node, a child with slot="left" | "right". An empty side pocket is just a hole in the panel. */
  left?: React.ReactNode | ((ctx: MorphFooterContext) => React.ReactNode);
  right?: React.ReactNode | ((ctx: MorphFooterContext) => React.ReactNode);
  /** Replaces the built-in crescent in the header pocket (the mark, at rest): a node, or a function given the pocket (variant 'mark'). Laid out at scale 1 (96 × 72) and zoomed with the pockets. In markup that cannot pass a node, a child with slot="header". */
  header?: React.ReactNode | ((ctx: MorphFooterContext & { variant: 'mark' | 'lockup' }) => React.ReactNode);
  /** Replaces the built-in wordmark and crescent in the header pocket when it opens (hover or focus): same forms as `header`, laid out at 340 × 88. Slot "lockup". Either one can be given alone; the other stays built in. */
  lockup?: React.ReactNode | ((ctx: MorphFooterContext & { variant: 'mark' | 'lockup' }) => React.ReactNode);
  /** A dock of space icons notched into the left or right edge, with its sidebar drawer. Hover an icon to open its space, click to keep it open, pin to settle it. Takes the place of the side pocket on its edge. */
  dock?: MorphDock | false;
  /** The dock's sidebar: expansion ('glass' | 'crack'), width, crack height and hover delays. */
  sidebar?: MorphSidebar;
  /** A top bar inside the panel, from just past the header pocket to the right edge (it follows the header as it widens). Its content: children with slot="topbar". Height defaults to the header pocket's height at rest. */
  topbar?: boolean | { height?: number };
  /** Controlled sidebar state. Uncontrolled: defaultSidebarState (default 'collapsed'; 'open' starts it kept open; a changed default resets it). */
  sidebarState?: 'collapsed' | 'open' | 'pinned';
  defaultSidebarState?: 'collapsed' | 'open' | 'pinned';
  onSidebarStateChange?: (state: 'collapsed' | 'open' | 'pinned') => void;
  /** Controlled active space (a dock item id; items given as labels get ids '0', '1', …). Uncontrolled: defaultActiveSpace (default the first). */
  activeSpace?: string;
  defaultActiveSpace?: string;
  onActiveSpaceChange?: (id: string) => void;
  /** The sidebar's content for the active space. In markup that cannot pass a function, children with slot="sidebar" and data-space="<id>" (one without data-space is the fallback). The shell draws the sidebar's head: the space's label and the pin. */
  renderSidebar?: (ctx: MorphSidebarContext) => React.ReactNode;
  /** Page content, inside the landscape panel. With a dock, a child with data-space="<id>" shows only while that space is active (children without it always show) (it scrolls there; pad by --ob-morph-header-h / --ob-morph-footer-h). */
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}
export declare function MorphShell(props: MorphShellProps): React.ReactElement;

/* Shell drawers */
export type DrawerEdge = 'left' | 'right' | 'top' | 'bottom';
export interface ShellDrawerProps {
  open?: boolean;
  /** Called with false when Escape, the scrim or the close button asks to close it. */
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  /** The edge it grows from. Default 'right'. */
  edge?: DrawerEdge;
  /** 'panel' (default) opens inside the landscape panel, over its interior background, clipped around the pockets. 'shell' covers the whole shell, margin and pockets included. Needs a MorphShell above it; without one it renders in place. */
  scope?: 'panel' | 'shell';
  /** Required accessible name, shown as the heading. */
  title: React.ReactNode;
  /** Width (left, right) or height (top, bottom): a number of px or any CSS length. Default 360px, never more than the container. */
  size?: number | string;
  closeLabel?: string;
  /** Normally from the shell; set it to use the drawer on its own. */
  theme?: 'night' | 'day';
  className?: string; style?: React.CSSProperties; children?: React.ReactNode;
}
export declare function ShellDrawer(props: ShellDrawerProps): React.ReactElement | null;
export interface MorphGeometryInput {
  /** The shell's measured size. */
  vw: number; vh: number;
  margin: number; radius: number; size: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  swap?: boolean; hover?: boolean;
  header: 'mark' | 'lockup' | false; footer: 'mark' | 'compact' | 'expanded' | false;
  left: 'mark' | 'compact' | 'expanded' | false; right: 'mark' | 'compact' | 'expanded' | false;
  leftAlign: 'start' | 'center' | 'end'; rightAlign: 'start' | 'center' | 'end';
}
export interface MorphSidePocket { /** depth into the panel */ w: number; /** length along the edge */ h: number; /** top of the notch, in panel coordinates */ y: number }
export interface MorphGeometry {
  margin: number; radius: number; PW: number; PH: number; scale: number; pocketRadius: number;
  rest: 'mark' | 'lockup' | null; shown: 'mark' | 'lockup' | null;
  header: [number, number] | null; footer: [number, number] | null; left: MorphSidePocket | null; right: MorphSidePocket | null;
  /** The panel's SVG outline, clip-path and rim both. */
  path: string;
}
/** The shell's whole layout as a pure function: one scale fitted to the pockets that are on, the notches, and the outline. */
export declare function morphGeometry(input: MorphGeometryInput): MorphGeometry;

/* Bento */
export type BentoSize = 'sm' | 'wide' | 'tall' | 'lg';
export interface BentoCellProps {
  /** sm 1×1 · wide 2×1 · tall 1×2 · lg 2×2 (in the 4-column grid; the grid drops to 2 columns under 640px). Default 'sm'. */
  size?: BentoSize;
  /** Set by BentoGrid from its theme and surface; pass it only when a cell is used on its own. */
  variant?: 'night' | 'day' | 'night-software' | 'day-software';
  /** Arrival order, 90ms apart. Set by BentoGrid. */
  index?: number;
  className?: string; style?: React.CSSProperties; children?: React.ReactNode;
}
export declare function BentoCell(props: BentoCellProps): React.ReactElement;
export interface BentoGridProps {
  /** Picks the glass and the lumens: night = Void glass, day = Canvas glass. Default 'night'. */
  theme?: 'night' | 'day';
  /** landscape = the Night/Day Landscape glass; software = the software pair (Graphite / Frost). Default 'landscape'. */
  surface?: 'landscape' | 'software';
  /** Sizes for the default cells, when no children are given. Default the seven-cell demo: lg, sm, tall, sm, wide, sm, sm. */
  cells?: BentoSize[];
  /** Lumens: three soft colours drifting under the glass. Default true. */
  lumens?: boolean;
  /** Pads the grid by the Morph shell's pocket sizes (--ob-morph-header-h / --ob-morph-footer-h). Use when it is the shell's child. */
  shell?: boolean;
  /** BentoCell children, or any nodes (each is wrapped in a 'sm' cell). Omit for the empty demo cells. */
  children?: React.ReactNode;
  className?: string; style?: React.CSSProperties;
}
export declare function BentoGrid(props: BentoGridProps): React.ReactElement;

/* Charts — EvilCharts' compound API (evilcharts.com), drawn in dependency-free SVG on Oblivion's chart tokens.
   Each root owns data + config; parts are children (<AreaChart.Grid/>, <AreaChart.Area dataKey/>…). No part children = a default set. */
export type ChartConfig = Record<string, {
  label?: React.ReactNode;
  /** One colour for both themes. */
  color?: string;
  /** EvilCharts colours per theme; several stops draw a gradient along the series. Default: the chart-1…6 slots in config order. */
  colors?: { light?: string[]; dark?: string[] };
  /** ComposedChart without parts: which mark this key draws. */
  type?: 'bar' | 'line' | 'area';
}>;
export type ChartCurve = 'linear' | 'monotone' | 'step' | 'bump';
export type ChartAnimation = 'none' | 'left-to-right' | 'right-to-left' | 'center-out' | 'edges-in';
export type ChartBackground = 'dots' | 'grid' | 'cross-hatch' | 'diagonal-lines' | 'plus';
export type ChartDotVariant = 'none' | 'default' | 'border' | 'colored-border' | 'ping';
export type ChartLegendVariant = 'square' | 'circle' | 'circle-outline' | 'rounded-square' | 'rounded-square-outline' | 'vertical-bar' | 'horizontal-bar';
export interface ChartBaseProps<T = Record<string, unknown>> {
  data: T[];
  config: ChartConfig;
  children?: React.ReactNode;
  /** Plot height in px (width follows the container). */
  height?: number;
  /** Shown above the plot; also the chart's accessible name. */
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Number format for values and the tooltip. Default: grouped, compact from 10,000. */
  valueFormatter?: (value: number) => string;
  /** Keeps the frame and dims it while data reloads (no skeleton, no layout jump). */
  isLoading?: boolean;
  /** Intro reveal, 680ms ease-out-soft; none under reduced motion. */
  animationType?: ChartAnimation;
  /** A faint pattern behind the plot, in the hairline colour. */
  backgroundVariant?: ChartBackground;
  /** Show the table view (it is always present for assistive tech). */
  table?: boolean;
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}
export interface ChartGridProps { horizontal?: boolean; vertical?: boolean; /** Radar only. */ gridType?: 'polygon' | 'circle' }
export interface ChartXAxisProps { dataKey?: string; hide?: boolean; tickFormatter?: (value: any) => React.ReactNode }
export interface ChartYAxisProps { hide?: boolean; tickCount?: number; domain?: [number | null, number | null]; tickFormatter?: (value: number) => React.ReactNode }
export interface ChartTooltipProps { /** frosted-glass = Oblivion chrome glass. */ variant?: 'default' | 'frosted-glass'; roundness?: 'sm' | 'md' | 'lg' | 'xl'; defaultIndex?: number; /** Crosshair / band wash. Default true. */ cursor?: boolean; dateFormatter?: (date: string) => string }
export interface ChartLegendProps { variant?: ChartLegendVariant; align?: 'left' | 'center' | 'right'; verticalAlign?: 'top' | 'bottom'; /** Entries become buttons that select one series. */ isClickable?: boolean; lessLabel?: string; moreLabel?: string }
export interface ChartDotProps { variant?: ChartDotVariant }
export interface ChartAreaProps { dataKey: string; variant?: 'gradient' | 'gradient-reverse' | 'solid' | 'dotted' | 'lines' | 'hatched'; strokeVariant?: 'solid' | 'dashed' | 'animated-dashed'; strokeWidth?: number; curveType?: ChartCurve; fillOpacity?: number; isClickable?: boolean; children?: React.ReactNode }
export interface ChartLineProps { dataKey: string; strokeVariant?: 'solid' | 'dashed' | 'animated-dashed'; strokeWidth?: number; curveType?: ChartCurve; /** Off by default: decoration, not data. */ glowing?: boolean; /** Draws the last segment dashed (a projection). */ enableBufferLine?: boolean; isClickable?: boolean; children?: React.ReactNode }
export interface ChartBarProps { dataKey: string; variant?: 'default' | 'hatched' | 'duotone' | 'duotone-reverse' | 'gradient' | 'stripped'; /** Data-end radius, px. Default 4. */ radius?: number; glowing?: boolean; /** Draws the last bar hatched (a projection). */ bufferBar?: boolean; enableHoverHighlight?: boolean; isClickable?: boolean }
interface CartesianRootProps<T> extends ChartBaseProps<T> { xDataKey?: string; curveType?: ChartCurve; defaultSelectedDataKey?: string | null; onSelectionChange?: (dataKey: string | null) => void }
export interface AreaChartProps<T = Record<string, unknown>> extends CartesianRootProps<T> { stackType?: 'default' | 'stacked' | 'expanded' }
export interface LineChartProps<T = Record<string, unknown>> extends CartesianRootProps<T> { /** Value at the end of each line. */ endLabels?: boolean }
export interface BarChartProps<T = Record<string, unknown>> extends CartesianRootProps<T> { stackType?: 'default' | 'stacked' | 'percent'; /** horizontal = bars run left to right. */ layout?: 'vertical' | 'horizontal'; barRadius?: number; barGap?: number; barCategoryGap?: number | string; /** Bar thickness cap, px. Default 24. */ barSize?: number }
export interface ComposedChartProps<T = Record<string, unknown>> extends CartesianRootProps<T> { barGap?: number; barCategoryGap?: number | string; barSize?: number }
type Parts<P> = { Grid: React.FC<ChartGridProps>; XAxis: React.FC<ChartXAxisProps>; YAxis: React.FC<ChartYAxisProps>; Tooltip: React.FC<ChartTooltipProps>; Legend: React.FC<ChartLegendProps>; Dot: React.FC<ChartDotProps>; ActiveDot: React.FC<ChartDotProps> } & P;
export declare const AreaChart: ((props: AreaChartProps) => React.ReactElement) & Parts<{ Area: React.FC<ChartAreaProps> }>;
export declare const LineChart: ((props: LineChartProps) => React.ReactElement) & Parts<{ Line: React.FC<ChartLineProps> }>;
export declare const BarChart: ((props: BarChartProps) => React.ReactElement) & Parts<{ Bar: React.FC<ChartBarProps> }>;
export declare const ComposedChart: ((props: ComposedChartProps) => React.ReactElement) & Parts<{ Bar: React.FC<ChartBarProps>; Line: React.FC<ChartLineProps>; Area: React.FC<ChartAreaProps> }>;
export interface RadarChartProps<T = Record<string, unknown>> extends ChartBaseProps<T> { /** The spoke label key. */ xDataKey?: string; max?: number; defaultSelectedDataKey?: string | null; onSelectionChange?: (dataKey: string | null) => void }
export interface ChartRadarProps { dataKey: string; variant?: 'filled' | 'lines'; fillOpacity?: number; isGlowing?: boolean; isClickable?: boolean; children?: React.ReactNode }
export declare const RadarChart: ((props: RadarChartProps) => React.ReactElement) & { Radar: React.FC<ChartRadarProps>; Grid: React.FC<ChartGridProps>; Dot: React.FC<ChartDotProps>; ActiveDot: React.FC<ChartDotProps>; Tooltip: React.FC<ChartTooltipProps>; Legend: React.FC<ChartLegendProps> };
export interface PieChartProps<T = Record<string, unknown>> extends ChartBaseProps<T> { /** The value key. */ dataKey: string; /** The category key; config is keyed by its values. */ nameKey: string; defaultSelectedSector?: string | null; onSelectionChange?: (name: string | null) => void }
export interface ChartPieProps { variant?: 'gradient'; /** px or '%' of the radius. Default '60%' (a donut); 0 = a pie. */ innerRadius?: number | string; outerRadius?: number | string; cornerRadius?: number; /** Degrees. Default: a 2px gap. */ paddingAngle?: number; /** Degrees, clockwise from 3 o'clock. Default -90 (12 o'clock). */ startAngle?: number; endAngle?: number; glowingSectors?: string[]; isClickable?: boolean }
export interface ChartLabelProps { type?: 'percent' | 'value' | 'name'; position?: 'inside' | 'outside' }
export interface ChartCenterProps { value?: React.ReactNode; label?: React.ReactNode }
export declare const PieChart: ((props: PieChartProps) => React.ReactElement) & { Pie: React.FC<ChartPieProps>; Label: React.FC<ChartLabelProps>; Center: React.FC<ChartCenterProps>; Tooltip: React.FC<ChartTooltipProps>; Legend: React.FC<ChartLegendProps> };
export interface RadialChartProps<T = Record<string, unknown>> extends ChartBaseProps<T> { nameKey: string; variant?: 'full' | 'semi'; max?: number; innerRadius?: number | string; outerRadius?: number | string; defaultSelectedDataKey?: string | null; onSelectionChange?: (name: string | null) => void }
export interface ChartRadialBarProps { dataKey: string; /** 0 = square ends. Default round. */ cornerRadius?: number; barSize?: number; /** The lighter track. Default true. */ showBackground?: boolean; isClickable?: boolean }
export declare const RadialChart: ((props: RadialChartProps) => React.ReactElement) & { RadialBar: React.FC<ChartRadialBarProps>; Center: React.FC<ChartCenterProps>; Tooltip: React.FC<ChartTooltipProps>; Legend: React.FC<ChartLegendProps> };
export interface SankeyData { nodes: { id?: string; name?: string; label?: string }[]; links: { source: string | number; target: string | number; value: number }[] }
export interface SankeyChartProps extends Omit<ChartBaseProps, 'data' | 'config'> { data: SankeyData; config?: ChartConfig; nodeWidth?: number; nodePadding?: number; /** 0–1. Default 0.5. */ linkCurvature?: number; /** justify = every sink in the last column. */ align?: 'left' | 'justify'; verticalAlign?: 'justify' | 'top'; defaultSelectedNode?: string | null; onSelectionChange?: (node: string | null) => void }
export declare const SankeyChart: ((props: SankeyChartProps) => React.ReactElement) & { Node: React.FC<{ radius?: number; isClickable?: boolean }>; NodeLabel: React.FC<{ position?: 'inside' | 'outside'; showValues?: boolean; valueFormatter?: (value: number) => string }>; Link: React.FC<{ variant?: 'gradient' | 'solid' | 'source' | 'target' }>; Tooltip: React.FC<ChartTooltipProps> };
export interface HeatmapChartProps extends ChartBaseProps<{ date: string; value: number }> { /** Days back from the last date (default 365), a year ('2026'), or [start, end]. */ range?: number | string | [string, string]; weekStart?: 'sunday' | 'monday'; /** Max cell size, px. Default 14. */ cellSize?: number; scale?: 'quantile' | 'linear'; /** Three upper bounds for steps 1–3; step 4 is above. */ thresholds?: number[]; animation?: 'none' | 'default'; defaultSelectedDate?: string | null; onSelectionChange?: (date: string | null) => void }
export declare const HeatmapChart: ((props: HeatmapChartProps) => React.ReactElement) & { Tooltip: React.FC<ChartTooltipProps>; Legend: React.FC<ChartLegendProps> };

declare global {
  interface Window {
    Oblivion: {
      Button: typeof Button; IconButton: typeof IconButton; Checkbox: typeof Checkbox; Radio: typeof Radio; Switch: typeof Switch; SegmentedControl: typeof SegmentedControl; Slider: typeof Slider; Badge: typeof Badge;
      TextField: typeof TextField; NumberStepper: typeof NumberStepper; Select: typeof Select; Combobox: typeof Combobox; MultiSelect: typeof MultiSelect; TextArea: typeof TextArea; FileUpload: typeof FileUpload;
      Breadcrumbs: typeof Breadcrumbs; Tabs: typeof Tabs; NavList: typeof NavList; Menu: typeof Menu; Pagination: typeof Pagination; Avatar: typeof Avatar; KeyValue: typeof KeyValue; Table: typeof Table; Accordion: typeof Accordion; Link: typeof Link; Kbd: typeof Kbd;
      Notice: typeof Notice; Toast: typeof Toast; Progress: typeof Progress; Spinner: typeof Spinner; Skeleton: typeof Skeleton; EmptyState: typeof EmptyState; Tooltip: typeof Tooltip; Popover: typeof Popover; Dialog: typeof Dialog; Drawer: typeof Drawer; CodeWell: typeof CodeWell; CommandMenu: typeof CommandMenu;
      Logo: typeof Logo; Icon: typeof Icon;
      PipelineNode: typeof PipelineNode; ProfileMenu: typeof ProfileMenu; ProfilePanel: typeof ProfilePanel; GlassPanel: typeof GlassPanel;
      MorphShell: typeof MorphShell; ShellDrawer: typeof ShellDrawer; morphGeometry: typeof morphGeometry; MorphingTabs: typeof Tabs; BentoGrid: typeof BentoGrid; BentoCell: typeof BentoCell;
      AreaChart: typeof AreaChart; LineChart: typeof LineChart; BarChart: typeof BarChart; ComposedChart: typeof ComposedChart; RadarChart: typeof RadarChart; PieChart: typeof PieChart; RadialChart: typeof RadialChart; SankeyChart: typeof SankeyChart; HeatmapChart: typeof HeatmapChart;
    };
  }
}
