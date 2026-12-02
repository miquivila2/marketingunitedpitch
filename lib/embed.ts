/**
 * Messages between the OBLIVION review shell (/) and the pages it frames. Same origin only.
 * Shell → page: { source: "oblivion-shell", type: "theme", theme }
 * Page → shell: { source: "nexora-page", type: "surface", theme, background, cause }
 * cause "load": the page's starting state (the shell answers with its own theme); "change": someone switched it in the page.
 */
export type Theme = "light" | "dark";
export const SHELL = "oblivion-shell";
export const PAGE = "nexora-page";

export type ShellMessage = { source: typeof SHELL; type: "theme"; theme: Theme };
export type PageMessage = { source: typeof PAGE; type: "surface"; theme: Theme; background: string; cause: "load" | "change" };

export const isShellMessage = (d: unknown): d is ShellMessage => !!d && typeof d === "object" && (d as ShellMessage).source === SHELL && (d as ShellMessage).type === "theme";
export const isPageMessage = (d: unknown): d is PageMessage => !!d && typeof d === "object" && (d as PageMessage).source === PAGE && (d as PageMessage).type === "surface";
