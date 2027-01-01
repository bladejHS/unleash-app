/* The words of the film, drawn once with the app's own letters (Archivo, extra-condensed black, as the poster's title)
   into one grey sheet: the name, the line under it, the record's stamps, and a white corner for the red plates. */
import type { Measures } from './film.ts';

const FAMILY = "Archivo, 'Arial Narrow', system-ui, sans-serif";
const font = (size: number) => `900 extra-condensed ${size}px ${FAMILY}`;

/** Where a word is in the sheet (0 to 1), and the box of its capitals there, in the sheet's pixels. */
export interface Word { u0: number; v0: number; u1: number; v1: number; left: number; top: number; right: number; bottom: number; capLeft: number; capTop: number; cap: number }
export interface Sheet { canvas: HTMLCanvasElement; name: Word; under: Word; stamps: Word[]; plate: { u: number; v: number }; measures: Measures }

/** An older browser does not know a stretch in the font of a canvas, and would keep the one set before. */
function set(pen: CanvasRenderingContext2D, size: number): void {
  pen.font = `900 ${size}px ${FAMILY}`;
  pen.font = font(size);
}

export function drawWords(stamps: string[]): Sheet {
  const canvas = document.createElement('canvas'), wide = 1024, pad = 10;
  const pen = canvas.getContext('2d');
  if (!pen) throw new Error('canvas');
  const sizes = { name: 240, under: 96, stamp: 84 };
  // a row to each word, with room for the accents above the capitals and the commas below
  canvas.width = wide; canvas.height = Math.ceil((sizes.name + sizes.under + stamps.length * sizes.stamp) * 1.3 + pad * 3 * (2 + stamps.length));
  pen.fillStyle = '#000'; pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.fillStyle = '#fff'; pen.textBaseline = 'alphabetic'; pen.textAlign = 'left';
  // the white corner the plates are drawn from
  pen.fillRect(wide - 12, 0, 12, 12);
  let x = pad, y = 0, rowHigh = 0;
  const place = (text: string, size: number, alone: boolean): Word => {
    set(pen, size);
    const box = pen.measureText(text), capH = pen.measureText('H').actualBoundingBoxAscent;
    const inkL = box.actualBoundingBoxLeft, inkR = box.actualBoundingBoxRight, up = Math.max(box.actualBoundingBoxAscent, capH), down = Math.max(0, box.actualBoundingBoxDescent);
    const w = inkL + inkR + pad * 2, h = up + down + pad * 2;
    if (alone || x + w > wide - 16) { x = pad; y += rowHigh; rowHigh = 0; }
    const base = y + pad + up, at = x + pad + inkL;
    pen.fillText(text, at, base);
    const word: Word = {
      u0: x / wide, v0: y / canvas.height, u1: (x + w) / wide, v1: (y + h) / canvas.height,
      left: x, top: y, right: x + w, bottom: y + h, capLeft: at - inkL, capTop: base - capH, cap: capH,
    };
    x += w + pad; rowHigh = Math.max(rowHigh, h + pad);
    return word;
  };
  const name = place('UNLEASH', sizes.name, true), under = place('YOUR INNER BEAST', sizes.under, true);
  const words = stamps.map((s) => place(s, sizes.stamp, true));
  const ratio = (w: Word) => (w.right - w.left - pad * 2) / w.cap;
  return {
    canvas, name, under, stamps: words, plate: { u: (wide - 6) / wide, v: 6 / canvas.height },
    measures: { name: ratio(name), under: ratio(under), stamps: words.map(ratio) },
  };
}

/** The letters may still be on their way: the film waits for them, but not for long. */
export async function lettersReady(): Promise<void> {
  await Promise.race([document.fonts.load(font(100), 'UNLEASH YOUR INNER BEAST 0123456789 ĂÂÎȘȚ'), new Promise((r) => { window.setTimeout(r, 1200); })]);
}
