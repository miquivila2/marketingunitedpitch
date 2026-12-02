import { forwardRef, type SVGProps } from "react";
import type { LucideIcon } from "lucide-react";

/**
 * Sakura, OBLIVION's review agent, as a 24px glyph: the presence's petal swarm (an oval of tiny dots, as in the canvas's
 * footer pocket) drawn in currentColor with two sakura-pink accents. Shaped like a Lucide icon so menus can take it.
 */
const PETALS: [number, number, number, number][] = [
  // x, y, r, opacity: a seeded oval swarm, denser at the centre (sized to read at 14–16px)
  [12, 12, 2.4, 1], [7.6, 10.2, 1.9, 0.95], [16.4, 10.4, 2, 0.9], [9.8, 15.4, 1.8, 0.9], [14.6, 15.6, 1.9, 0.95],
  [3.8, 12.6, 1.3, 0.7], [20.2, 12.4, 1.4, 0.7], [12, 6.4, 1.5, 0.8], [12.2, 18.6, 1.3, 0.75], [6.2, 6.8, 1.1, 0.6],
  [17.8, 6.6, 1.1, 0.6], [5.6, 17.6, 1, 0.55], [18.6, 17.8, 1, 0.55],
];
const ACCENTS: [number, number, number][] = [[9.6, 12.4, 1.3], [14.6, 11.8, 1.2]];

export const SakuraIcon = forwardRef<SVGSVGElement, SVGProps<SVGSVGElement> & { size?: number; strokeWidth?: number | string }>(function SakuraIcon(
  { size = 24, strokeWidth: _strokeWidth, ...props },
  ref,
) {
  void _strokeWidth;
  return (
    <svg ref={ref} xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      {PETALS.map(([x, y, r, o], i) => (
        <circle key={i} cx={x} cy={y} r={r} opacity={o} />
      ))}
      {ACCENTS.map(([x, y, r], i) => (
        <circle key={`a${i}`} cx={x} cy={y} r={r} fill="#e98fb0" />
      ))}
    </svg>
  );
}) as unknown as LucideIcon;
