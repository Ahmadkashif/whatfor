"use client";
export function Taps<T extends string>({ legend, name, options, value, onPick }: { legend: string; name: string; options: Record<T, string>; value: T | null; onPick: (v: T | null) => void }) {
  return <fieldset className="taps"><legend>{legend}</legend><div>{(Object.entries(options) as [T, string][]).map(([k, t]) => <label key={k}><input type="radio" name={name} value={k} checked={value === k} onChange={() => onPick(k)} /><span>{t}</span></label>)}</div></fieldset>;
}
export function Many<T extends string>({ legend, options, value, onPick }: { legend: string; options: Record<T, string>; value: T[]; onPick: (v: T[]) => void }) {
  return <fieldset className="taps"><legend>{legend}</legend><div>{(Object.entries(options) as [T, string][]).map(([k, t]) => <label key={k}><input type="checkbox" checked={value.includes(k)} onChange={(e) => onPick(e.target.checked ? [...value, k] : value.filter((x) => x !== k))} /><span>{t}</span></label>)}</div></fieldset>;
}
