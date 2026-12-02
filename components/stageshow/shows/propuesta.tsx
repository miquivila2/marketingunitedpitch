"use client";

import { Button, Caret, Icon, Roll, Stage, type Act } from "../kit";
import { useHostTheme } from "../use-host-theme";
import { MuPage, n } from "./page";
import "../look.css";
import "./propuesta.css";

/**
 * 2 · Propuesta (Equipo). Valeria prices the last line of the quote. As soon as the price is in, the totals
 * add it up: price before VAT, profit and its margin, and what the client sees with VAT. Then she sends it.
 * Buildable as is: a table that sums its columns. The numbers are the Paper's "Equipo 2" board.
 * Reset: the page fades as a page reopening does.
 */

const LINES = [
  ["Personal, 16 personas", 120000, 168000],
  ["Stands y montaje", 122000, 176000],
  ["Producto y logística", 46000, 64000],
  ["Promocionales", 14000, 20000],
] as const;
const LAST = { name: "Coordinación y reporte", cost: 34000, price: 52000 };
const COST = 336000;
const VAT = 0.16;
const REST = { x: 560, y: 410 };

type S = { price: string; typing: boolean; priced: boolean; sent: "no" | "sending" | "yes"; out: boolean };
const initial: S = { price: "", typing: false, priced: false, sent: "no", out: false };
const poster: S = { ...initial, price: "52,000", priced: true, sent: "yes" };

async function script(a: Act<S>) {
  await a.wait(800);
  await a.click("price");
  a.put({ typing: true });
  await a.type("price", "52,000", { interval: 110 });
  await a.wait(250);
  // Tab out of the field: the line is priced and the totals take it in.
  await a.key("tab");
  a.put({ typing: false, priced: true });
  await a.wait(1300);
  a.mark("send");
  await a.click("send");
  a.put({ sent: "sending" });
  await a.wait(700);
  a.put({ sent: "yes" });
  a.mark("payoff");
  await a.move(REST);
  await a.wait(2400);
  a.mark("reset");
  await a.set({ out: true });
  await a.wait(260);
  await a.snap({ ...initial, out: true });
  await a.set({ out: false });
  await a.wait(500);
}

const LABEL = { no: "Enviar a Café Lumbre", sending: "Enviando…", yes: "Enviada a Café Lumbre" } as const;
const money = (v: number) => `$${n(v)}`;

export default function Propuesta() {
  const theme = useHostTheme();
  return (
    <Stage<S>
      width={720}
      height={440}
      compact={{ below: 600, width: 358, height: 670 }}
      initial={initial}
      poster={poster}
      script={script}
      theme={theme}
      cursor={{ at: { wide: REST, compact: { x: 300, y: 640 } } }}
      className="mu-show pr"
    >
      {(s) => {
        const price = LINES.reduce((sum, l) => sum + l[2], 0) + (s.priced ? LAST.price : 0);
        const profit = price - COST;
        return (
          <MuPage step="Propuesta" stepPhoto="vaso-blanco" who="Valeria Ortiz" out={s.out}>
            <h2 className="mu-h1 pr-title">Propuesta para Café Lumbre</h2>
            <div className="pr-table">
              <div className="pr-line pr-line--head">
                <span>Concepto</span>
                <span>Costo</span>
                <span>Precio</span>
              </div>
              {LINES.map(([name, cost, p]) => (
                <div key={name} className="pr-line">
                  <span>{name}</span>
                  <span className="mu-num mu-muted">{money(cost)}</span>
                  <span className="mu-num">{money(p)}</span>
                </div>
              ))}
              <div className="pr-line">
                <span>{LAST.name}</span>
                <span className="mu-num mu-muted">{money(LAST.cost)}</span>
                <span className="pr-cell" data-target="price" data-cursor="text" data-field={!s.priced || undefined} data-focus={s.typing || undefined}>
                  <span className="mu-num">{s.price ? `$${s.price}` : ""}</span>
                  {s.typing ? <Caret /> : null}
                </span>
              </div>
              <div className="pr-line pr-line--total">
                <span>Sin IVA</span>
                <span className="mu-num">{money(COST)}</span>
                <span className="mu-num">
                  <Roll delay={150}>{money(price)}</Roll>
                </span>
              </div>
              <span className="pr-add mu-muted">
                <Icon name="plus" size={13} /> Agregar línea
              </span>
            </div>

            <div className="pr-sum mu-card">
              <span className="mu-muted">Precio sin IVA</span>
              <span className="pr-sum__price mu-num mu-display-num">
                <Roll delay={150}>{money(price)}</Roll>
              </span>
              <div className="mu-row">
                <span className="mu-muted">Costo</span>
                <span className="mu-num">{money(COST)}</span>
              </div>
              <div className="mu-row">
                <span className="mu-muted">Ganancia</span>
                <span className="mu-num pr-strong">
                  <Roll delay={300}>{`${money(profit)} · ${Math.round((profit / price) * 100)}%`}</Roll>
                </span>
              </div>
              <span className="pr-vat mu-muted">
                Con IVA el cliente ve{" "}
                <span className="mu-num">
                  <Roll delay={450}>{money(Math.round(price * (1 + VAT)))}</Roll>
                </span>
              </span>
              <Button
                variant="primary"
                size="large"
                className="mu-cta pr-send"
                data-target="send"
                icon={s.sent === "yes" ? <Icon name="check" size={14} /> : undefined}
              >
                {LABEL[s.sent]}
              </Button>
            </div>
          </MuPage>
        );
      }}
    </Stage>
  );
}
