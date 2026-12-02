import type { ReactNode } from "react";
import { Roll, Window } from "../kit";

/** A number as the Paper writes it: 9,600. */
export const n = (v: number) => v.toLocaleString("en-US");

/** One of the photos in public/photos, as a CSS background. */
export const photo = (name: string) => ({ backgroundImage: `url(/photos/${name}.jpg)` });

/**
 * A Marketing United web page in a browser window, with the header every Paper board has: the brand, the campaign step
 * with its photo (teal on the client's screens, as the journey marks the client), and who is signed in. `out` fades the page as a page reopening does: that is every loop's reset.
 */
export function MuPage({
  step,
  stepPhoto,
  who,
  client,
  out,
  className,
  children,
}: {
  step: string;
  stepPhoto: string;
  who: string;
  client?: boolean;
  out?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Window className={`mu-win${className ? ` ${className}` : ""}`}>
      <div className="mu-page" data-out={out || undefined}>
        <div className="mu-top">
          <span className="mu-top__brand">Marketing United</span>
          <span className="mu-step" data-client={client || undefined}>
            <span className="mu-step__photo" style={photo(stepPhoto)} />
            <Roll>{step}</Roll>
          </span>
          <span>{who}</span>
        </div>
        {children}
      </div>
    </Window>
  );
}

const ADMIN_TABS = ["Campañas", "Calendario", "Equipo", "Cobros"] as const;

/**
 * The office's web app (the admin panel) in a browser window, with the header of the Paper's "J · Admin" boards: the
 * brand, the four tabs with the open one on a white pill, and Valeria Ortiz signed in. `out` fades the page as
 * MuPage's does: that is every loop's reset.
 */
export function AdminPage({ tab, out, className, children }: { tab: (typeof ADMIN_TABS)[number]; out?: boolean; className?: string; children: ReactNode }) {
  return (
    <Window className={`mu-win${className ? ` ${className}` : ""}`}>
      <div className="mu-page" data-out={out || undefined}>
        <div className="mu-top ad-top">
          <span className="mu-top__brand">Marketing United</span>
          <span className="ad-tabs">
            {ADMIN_TABS.map((t) => (
              <span key={t} className="ad-tab" data-on={t === tab || undefined}>
                {t}
              </span>
            ))}
          </span>
          <span className="ad-who">Valeria Ortiz</span>
        </div>
        {children}
      </div>
    </Window>
  );
}
