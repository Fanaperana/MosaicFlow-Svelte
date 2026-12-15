// The 2D canvas in some WebView2 builds ignores oklch() and keeps its previous colour, while the
// theme tokens are oklch. This turns a token value into an rgb() string the canvas accepts.

const OKLCH = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+)(%?))?\s*\)$/i;

function toSrgbChannel(linear: number): number {
  const v = linear <= 0.0031308 ? 12.92 * linear : 1.055 * Math.pow(linear, 1 / 2.4) - 0.055;
  return Math.round(Math.min(1, Math.max(0, v)) * 255);
}

/** `oklch(L C H [/ A])` to `rgb(r g b / a)`; any other value comes back unchanged. */
export function canvasColor(value: string): string {
  const m = OKLCH.exec(value.trim());
  if (!m) return value;
  const l = Number(m[1]) / (m[2] ? 100 : 1);
  const c = Number(m[3]);
  const h = (Number(m[4]) * Math.PI) / 180;
  const alpha = m[5] === undefined ? 1 : Number(m[5]) / (m[6] ? 100 : 1);

  // OKLCH -> OKLab -> LMS -> linear sRGB (Björn Ottosson's matrices).
  const a = c * Math.cos(h);
  const b = c * Math.sin(h);
  const l_ = Math.pow(l + 0.3963377774 * a + 0.2158037573 * b, 3);
  const m_ = Math.pow(l - 0.1055613458 * a - 0.0638541728 * b, 3);
  const s_ = Math.pow(l - 0.0894841775 * a - 1.291485548 * b, 3);
  const r = toSrgbChannel(4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_);
  const g = toSrgbChannel(-1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_);
  const bl = toSrgbChannel(-0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_);
  return alpha < 1 ? `rgba(${r}, ${g}, ${bl}, ${alpha})` : `rgb(${r}, ${g}, ${bl})`;
}
