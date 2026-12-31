"use client";
import { useMemo, useState } from "react";
import type { PressureId } from "@/engine/pressure";
import { talk, type Who } from "@/engine/talk";
import { keep } from "@/product/words";
import { Answer } from "./answer";
import { Slip } from "./slip";

/** Made-up lines. The visitor can type over them, and the real reader answers. */
const lines: [string, string, Who | null, PressureId[]][] = [
  ["Bail money", "My grandson is in jail after a car accident, and his lawyer needs the bail today.", "remote", []],
  ["A safe account", "The fraud department from my bank called and I have to move my money to a safe account.", "office", []],
  ["An apartment", "It's the deposit for an apartment, the owner is overseas and will mail the keys.", "stranger", []],
  ["Mom's groceries", "Monthly money for my mother's groceries.", "close", []],
];
export function Hero({ children }: { children: React.ReactNode }) {
  const [story, set] = useState(lines[0]![1]), line = lines.find((l) => l[1] === story), t = useMemo(() => talk(story, { who: line?.[2] ?? null, checked: null, pressed: [] }), [story, line]);
  return (
    <section className="hero">
      <div><Slip label={<span className="hero-ask">What&apos;s it for?</span>} value={story} tells={t.tells} onChange={set} max={400} />
        <p className="tries"><span>Or try</span>{lines.map(([name, text]) => <button key={name} type="button" className="quiet" aria-pressed={text === story} onClick={() => set(text)}>{name}</button>)}</p>
        {children}</div>
      <Answer seen={keep(t)} live />
    </section>
  );
}
