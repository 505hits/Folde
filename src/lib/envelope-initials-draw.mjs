// Draws the couple's initials the way each envelope carries them: pressed into
// wax, embossed on paper, stamped in gold or lit from inside. Everything happens
// in a square of 480 units that follows the seal (or the flap) in the film.

const LATIN = { letters: 'Pinyon Script', amp: 'Italianno' };
const scriptOf = (text) => /[\u0600-\u06ff]/.test(text) ? 'arabic' : /[\u0370-\u03ff\u0400-\u04ff]/.test(text) ? 'cyrillic' : 'latin';

const fontsFor = (style, script) => {
  if (script === 'arabic') return { letters: 'Aref Ruqaa', amp: 'Italianno', scale: 0.72 };
  if (style.serif) return { letters: 'EB Garamond', amp: 'EB Garamond', scale: 1 };
  if (script === 'cyrillic') return { letters: 'Marck Script', amp: 'Italianno', scale: 0.92 };
  return { ...LATIN, scale: 1 };
};

/** For every row, where the ink of a sign starts and ends, seen from its origin. */
function profile(context, sign, font) {
  const size = 480; const origin = 160; const line = 300;
  context.save(); context.setTransform(1, 0, 0, 1, 0, 0); context.clearRect(0, 0, size, size);
  context.font = font; context.fillText(sign, origin, line);
  const data = context.getImageData(0, 0, size, size).data;
  context.clearRect(0, 0, size, size); context.restore();
  const box = { starts: new Map(), ends: new Map(), left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (data[(y * size + x) * 4 + 3] > 90) {
    const row = y - line; const at = x - origin;
    if (!box.starts.has(row)) box.starts.set(row, at);
    box.ends.set(row, at);
    box.left = Math.min(box.left, at); box.right = Math.max(box.right, at); box.top = Math.min(box.top, row); box.bottom = Math.max(box.bottom, row);
  }
  return Number.isFinite(box.left) ? box : { ...box, left: 0, right: 0, top: 0, bottom: 0 };
}

/** Where every sign goes: [{ sign, font, size, x, y, weight }] in units of the square. */
function place(context, style, first, second) {
  const family = (name) => style.families?.[name] || `"${name}"`;
  const fonts = fontsFor(style, scriptOf(first + second));
  const measure = (sign, font, size) => {
    context.font = `${size}px ${family(font)}`;
    const box = context.measureText(sign);
    return { left: box.actualBoundingBoxLeft, right: box.actualBoundingBoxRight, up: box.actualBoundingBoxAscent, down: box.actualBoundingBoxDescent };
  };
  const size = style.size * fonts.scale;
  if (style.apart) {
    return [[first, style.apart[0]], [second, style.apart[1]]].filter(([sign]) => sign).map(([sign, centre]) => {
      let own = size; let box = measure(sign, fonts.letters, own);
      const shrink = Math.min(1, style.room / (box.left + box.right)); own *= shrink; box = measure(sign, fonts.letters, own);
      return { sign, font: fonts.letters, size: own, x: centre - (box.right - box.left) / 2, y: style.y };
    });
  }
  const signs = [{ sign: first, font: fonts.letters, size, dy: style.first || 0 }];
  if (second) signs.push(
    { sign: '&', font: fonts.amp, size: style.size * style.amp, dy: style.ampDy || 0 },
    { sign: second, font: fonts.letters, size, dy: style.second || 0 });
  let scale = 1; let laid;
  for (let turn = 0; turn < 3; turn++) {
    let previous = null; let left = Infinity; let right = -Infinity; let top = Infinity; let bottom = -Infinity;
    laid = signs.map((sign) => {
      const now = { ...sign, size: sign.size * scale, y: sign.dy * scale, x: 0 };
      const outline = profile(context, sign.sign, `${now.size}px ${family(sign.font)}`);
      if (previous) {
        let gap = Infinity;
        for (const [row, from] of outline.starts) for (let near = -5; near <= 5; near++) {
          const end = previous.outline.ends.get(row + Math.round(now.y - previous.y) + near);
          if (end !== undefined) gap = Math.min(gap, from - end);
        }
        const before = previous.x + previous.outline.right; const width = outline.right - outline.left;
        const close = Number.isFinite(gap) ? previous.x - gap + style.gap * scale : -Infinity;
        now.x = Math.max(close, before - outline.left - width * 0.45);
      }
      left = Math.min(left, now.x + outline.left); right = Math.max(right, now.x + outline.right);
      top = Math.min(top, now.y + outline.top); bottom = Math.max(bottom, now.y + outline.bottom);
      previous = { ...now, outline };
      return now;
    });
    Object.assign(laid, { left, width: right - left, top, bottom });
    const fit = Math.min(1, style.width / laid.width, style.height / (bottom - top));
    if (fit > 0.995) break;
    scale *= fit;
  }
  return laid.map((sign) => ({ ...sign, x: sign.x + style.x - laid.left - laid.width / 2, y: sign.y + style.y - (laid.top + laid.bottom) / 2 }));
}

function lines(context, style, words) {
  const family = style.families?.[words.font] || `"${words.font}"`;
  const step = style.leading * (words.lines.length > 3 ? 0.8 : 1);
  let size = style.size * (words.scale || 1);
  context.font = `${size}px ${family}`;
  const widest = Math.max(...words.lines.map((line) => context.measureText(line).width));
  size *= Math.min(1, style.width / widest);
  context.font = `${size}px ${family}`;
  return words.lines.map((line, index) => ({
    sign: line, font: words.font, size,
    x: style.x - context.measureText(line).width / 2, y: style.y + (index - (words.lines.length - 1) / 2) * step + size * 0.22,
  }));
}

const hex = (color) => [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16));

function blur(values, side, radius) {
  let from = values;
  for (let pass = 0; pass < 2; pass++) for (const [step, line] of [[1, side], [side, 1]]) {
    const to = new Float32Array(from.length); const span = radius * 2 + 1;
    for (let row = 0; row < side; row++) {
      const start = row * line; let sum = 0;
      for (let k = -radius; k <= radius; k++) sum += k < 0 ? 0 : from[start + k * step];
      for (let k = 0; k < side; k++) {
        to[start + k * step] = sum / span;
        sum += (k + radius + 1 < side ? from[start + (k + radius + 1) * step] : 0) - (k - radius >= 0 ? from[start + (k - radius) * step] : 0);
      }
    }
    from = to;
  }
  return from;
}

/** The fonts a lettering needs. */
export function initialsFonts(style, content) {
  if (content.lines) return [content.font];
  const fonts = fontsFor(style, scriptOf(content.first + content.second));
  return [...new Set([fonts.letters, fonts.amp])];
}

/** Paints one look of the signs on a canvas of `side` pixels. */
export function drawInitials(canvas, style, look, content, side = 720) {
  canvas.width = side; canvas.height = side;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const unit = side / 480;
  const signs = content.lines ? lines(context, style, content) : place(context, style, content.first, content.second);
  context.setTransform(unit, 0, 0, unit, 0, 0);
  context.fillStyle = context.strokeStyle = '#000'; context.lineJoin = 'round';
  for (const { sign, font, size, x, y } of signs) {
    context.font = `${size}px ${style.families?.[font] || `"${font}"`}`;
    context.fillText(sign, x, y);
    const thick = look.thick ?? style.thick; if (thick) { context.lineWidth = thick; context.strokeText(sign, x, y); }
  }
  const image = context.getImageData(0, 0, side, side); const pixels = image.data;
  const mask = new Float32Array(side * side);
  for (let i = 0; i < mask.length; i++) mask[i] = pixels[i * 4 + 3] / 255;
  const at = (units) => Math.max(1, Math.round(units * unit));
  const relief = look.light ? blur(mask, side, at(look.round || 1.6)) : null;
  const halo = look.halo ? blur(mask, side, at(look.haloSize)) : null;
  const shade = look.cast ? blur(mask, side, at(look.castSize || 2)) : null;
  const light = look.light && hex(look.light); const dark = look.dark && hex(look.dark);
  const fill = look.fill && hex(look.fill); const glow = look.halo && hex(look.halo); const cast = look.cast && hex(look.cast);
  const shift = shade ? at(look.castShift ?? 2) : 0; const reach = at(1.4);
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) {
    const i = y * side + x; let r = 0; let g = 0; let b = 0; let a = 0;
    const over = (color, alpha) => { if (alpha <= 0) return; const s = Math.min(1, alpha); const total = s + a * (1 - s); r = (color[0] * s + r * a * (1 - s)) / total; g = (color[1] * s + g * a * (1 - s)) / total; b = (color[2] * s + b * a * (1 - s)) / total; a = total; };
    if (shade && x >= shift && y >= shift) over(cast, shade[i - shift * side - shift] * look.castStrength);
    if (halo) over(glow, halo[i] * look.haloStrength);
    if (fill) over(fill, mask[i] * (look.fillStrength ?? 1));
    if (relief && x >= reach && y >= reach && x < side - reach && y < side - reach) {
      const slope = ((relief[i + reach] - relief[i - reach]) * (look.across ?? 0.7) + (relief[i + reach * side] - relief[i - reach * side])) * look.strength;
      const inside = look.inside ? mask[i] : 1;
      if (slope > 0) over(light, slope * inside); else over(dark, -slope * (look.darker ?? 1) * inside);
    }
    pixels[i * 4] = r; pixels[i * 4 + 1] = g; pixels[i * 4 + 2] = b; pixels[i * 4 + 3] = a * 255;
  }
  context.setTransform(1, 0, 0, 1, 0, 0); context.putImageData(image, 0, 0);
}
