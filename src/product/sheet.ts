import { type PDFFont, PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { type ScriptId, script } from "../engine/scripts.ts";
import { es, type Lang, sender } from "./words.ts";

const ink = rgb(0.227, 0.051, 0.094), pink = rgb(1, 0.827, 0.863), white = rgb(1, 1, 1), soft = rgb(0.4, 0.22, 0.27);
const safe = (s: string) => s.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2013\u2014\u2212]/g, "-").replace(/\s+/g, " ").replace(/[^\x20-\x7e\xa0-\xff]/g, "?");
/** One page for the sender to take away. It has no amount, no name and none of their own words, because others may see it. */
export async function sheet(company: string, g: { id: ScriptId | null; lang: Lang; phone: string; day: string; sample?: boolean }) {
  const doc = await PDFDocument.create(), page = doc.addPage([612, 792]), font = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold), w = sender[g.lang], en = g.lang === "en", s = g.id ? script(g.id) : null;
  const title = w.title; doc.setTitle(safe(title)); doc.setProducer("Whatfor"); doc.setCreator("Whatfor"); doc.setLanguage(g.lang);
  const text = (t: string, x: number, y: number, size: number, face: PDFFont = font, color = ink, width = 500) => {
    let line = "", at = y; const put = () => { page.drawText(line, { x, y: at, size, font: face, color }); at -= size * 1.35; line = ""; };
    for (const word of safe(t).split(" ")) { if (line && face.widthOfTextAtSize(`${line} ${word}`, size) > width) put(); line = line ? `${line} ${word}` : word; }
    if (line) put(); return at;
  };
  page.drawRectangle({ x: 0, y: 612, width: 612, height: 180, color: pink });
  text(company, 56, 746, 12); let at = text(title, 56, 700, 32, bold);
  text(w.advice.stop[1], 56, at + 6, 13);
  at = 576;
  if (s) { text(w.seems, 56, at, 11, font, soft); at = text(en ? s.name : es[s.id].name, 56, at - 26, 22, bold) - 6;
    for (const [k, step] of (en ? s.steps : es[s.id].steps).entries()) { page.drawText(`${k + 1}`, { x: 56, y: at, size: 12, font: bold, color: ink }); at = text(step, 76, at, 12, font, ink, 470) - 3; } at -= 10; }
  const box = s ? (en ? s.check : es[s.id].check) : en ? "Hang up. Call the person or company on a number you already had, before any money moves." : "Cuelgue. Llame a la persona o empresa a un número que usted ya tenía, antes de enviar dinero.";
  page.drawRectangle({ x: 56, y: at - 78, width: 500, height: 88, color: ink }); text(w.first, 74, at - 14, 11, font, white); text(box, 74, at - 36, 14, bold, white, 464); at -= 108;
  at = text(w.help, 56, at, 14, bold) - 4;
  for (const t of [w.danger, w.aarp, w.elder, w.report]) at = text(t, 56, at, 12) - 5;
  if (g.phone) at = text(`${company}: ${g.phone}`, 56, at, 12, bold) - 5;
  text(`${g.day}. ${en ? "Made with Whatfor. It compares a reason with known scams and can be wrong." : "Hecho con Whatfor. Compara un motivo con estafas conocidas y puede equivocarse."}${g.sample ? (en ? " SAMPLE from a made-up company." : " MUESTRA de una empresa inventada.") : ""}`, 56, 40, 8.5, font, soft);
  return doc.save();
}
