/**
 * Direct embedding of the `svg-nhan-vat` reference library (thamchieu.md v1.17.2).
 *
 * Those SVGs are self-contained animated documents: CSS `@keyframes` move the bones,
 * `data-hair/hat/beard/outfit` select appearance parts and `data-expression/mouth/blink/
 * complexion` select the face, all through CSS custom properties and `display:var(--…)`.
 * The engine's rasterizer (resvg) does not run CSS animations or resolve that variable
 * system, so a frame is *baked* here, deterministically, at a given clip time:
 * keyframe transforms are sampled and written as `transform` attributes, custom
 * properties are resolved, `display:none` subtrees are dropped and the `<style>` is
 * removed. The result is plain static SVG markup of the original artwork — no rig
 * substitution and no separate static overlay layer.
 */

export interface SvgAppearance {
  hair?: string;
  hat?: string;
  beard?: string;
  outfit?: string;
  colors?: Partial<Record<"hair" | "beard" | "shirt" | "pants" | "shoes" | "hat", string>>;
}

export interface SvgFace {
  expression?: string;
  mouth?: string;
  blink?: string;
  complexion?: string;
}

export interface SvgProfile {
  appearance?: SvgAppearance;
  expression?: string;
  mouth?: string;
  blink?: string;
  complexion?: string;
}

/** The subset of `danh-muc.json` the engine reads. */
export interface SvgCatalog {
  assetVersion?: string;
  clips?: Record<string, { file: string; duration: number; playback?: string; anchorX?: number; groundY?: number; freeHands?: string[] }>;
  props?: Record<string, { file: string; grip?: [number, number]; groundY?: number; states?: Record<string, { duration: number; playback?: string }> }>;
  effects?: Record<string, { file: string; grip?: [number, number]; groundY?: number; states?: Record<string, { duration: number; playback?: string }> }>;
  profiles?: Record<string, SvgProfile>;
  faceControls?: Record<string, string[]>;
}

/**
 * Làng Hạ profiles. `danh-muc.json` ships no profile for these characters (only
 * cao-tong-le/thuong, nguyen-du, quan-hau, thi-nu, thien-loi, tran-tuc), so the
 * village cast is defined here from the library's own appearance parts and colours
 * instead of leaving `profile: null` and recolouring a different rig.
 */
export const LANG_HA_PROFILES: Record<string, SvgProfile> = {
  ti: { appearance: { hair: "tuft", outfit: "casual", colors: { hair: "#2A1C12", shirt: "#7A4A2A", pants: "#4A3520", shoes: "#211710" } }, expression: "binh-thuong" },
  "ba-ca": { appearance: { hair: "chuy-ke", outfit: "giao-linh", colors: { hair: "#E8E2D0", shirt: "#3A2E3E", pants: "#2A2130", shoes: "#17121C" } }, expression: "binh-thuong" },
  "ong-do": { appearance: { hat: "phoc-dau", beard: "moustache-up", outfit: "sam-tu-dien", colors: { beard: "#3A3A3A", shirt: "#232B33", pants: "#FFFFFF", shoes: "#141A20" } }, expression: "mat-hip" },
  "bac-mo": { appearance: { hair: "short", outfit: "casual", colors: { hair: "#332416", shirt: "#4A3A26", pants: "#33281A", shoes: "#211710" } }, expression: "binh-thuong" },
  "dan-lang": { appearance: { hair: "short", outfit: "casual", colors: { hair: "#211710", shirt: "#4A4238", pants: "#33281A", shoes: "#211710" } }, expression: "binh-thuong" },
};

export function resolveSvgProfile(profile: string | SvgProfile | undefined, catalog?: SvgCatalog): SvgProfile {
  if (!profile) return {};
  if (typeof profile !== "string") return profile;
  const found = LANG_HA_PROFILES[profile] ?? catalog?.profiles?.[profile];
  if (!found) throw new Error(`svg-nhan-vat: unknown profile "${profile}" (known: ${[...Object.keys(LANG_HA_PROFILES), ...Object.keys(catalog?.profiles ?? {})].join(", ")})`);
  return found;
}

// ---------------------------------------------------------------------------
// Minimal XML tree (the library's SVGs are well-formed XML)
// ---------------------------------------------------------------------------

interface XmlNode {
  tag: string;
  attrs: Record<string, string>;
  children: (XmlNode | string)[];
}

function parseXml(svg: string): XmlNode {
  const root: XmlNode = { tag: "#root", attrs: {}, children: [] };
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*)\s*(\/?)>|([^<]+)/g;
  for (let m = re.exec(svg); m; m = re.exec(svg)) {
    if (m[1] !== undefined) stack[stack.length - 1].children.push(m[1]);
    else if (m[6] !== undefined) stack[stack.length - 1].children.push(m[6]);
    else if (m[3]) {
      if (m[2]) stack.pop();
      else {
        const attrs: Record<string, string> = {};
        for (const a of (m[4] ?? "").matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'))?/g)) attrs[a[1]] = a[2] ?? a[3] ?? "";
        const node: XmlNode = { tag: m[3], attrs, children: [] };
        stack[stack.length - 1].children.push(node);
        if (!m[5]) stack.push(node);
      }
    }
  }
  const doc = root.children.find((c): c is XmlNode => typeof c !== "string");
  if (!doc) throw new Error("svg-nhan-vat: no SVG element found");
  return doc;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
function serialize(node: XmlNode): string {
  const attrs = Object.entries(node.attrs).map(([k, v]) => ` ${k}="${esc(v)}"`).join("");
  if (!node.children.length) return `<${node.tag}${attrs}/>`;
  return `<${node.tag}${attrs}>${node.children.map((c) => (typeof c === "string" ? c : serialize(c))).join("")}</${node.tag}>`;
}

// ---------------------------------------------------------------------------
// CSS: rules, custom properties, keyframes
// ---------------------------------------------------------------------------

interface CssRule { selector: string; decls: Record<string, string> }
interface Keyframe { at: number; decls: Record<string, string> }

function parseDecls(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of text.split(";")) {
    const i = part.indexOf(":");
    if (i > 0) out[part.slice(0, i).trim()] = part.slice(i + 1).trim().replace(/\s*!important$/, "");
  }
  return out;
}

function parseCss(css: string): { rules: CssRule[]; keyframes: Map<string, Keyframe[]> } {
  const rules: CssRule[] = [];
  const keyframes = new Map<string, Keyframe[]>();
  const text = css.replace(/\/\*[\s\S]*?\*\//g, "");
  let i = 0;
  while (i < text.length) {
    const open = text.indexOf("{", i);
    if (open < 0) break;
    const head = text.slice(i, open).trim();
    let depth = 1, j = open + 1;
    while (j < text.length && depth) { if (text[j] === "{") depth++; else if (text[j] === "}") depth--; j++; }
    const body = text.slice(open + 1, j - 1);
    i = j;
    if (!head) continue;
    if (head.startsWith("@keyframes")) {
      const name = head.slice(10).trim();
      const frames: Keyframe[] = [];
      for (const m of body.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        for (const sel of m[1].split(",")) {
          const s = sel.trim();
          const at = s === "from" ? 0 : s === "to" ? 1 : parseFloat(s) / 100;
          if (Number.isFinite(at)) frames.push({ at, decls: parseDecls(m[2]) });
        }
      }
      keyframes.set(name, frames.sort((a, b) => a.at - b.at));
    } else if (head.startsWith("@media")) {
      // Reduced-motion guards only; baking always samples the animation itself.
      continue;
    } else {
      for (const sel of head.split(",")) rules.push({ selector: sel.trim(), decls: parseDecls(body) });
    }
  }
  return { rules, keyframes };
}

const EASINGS: Record<string, (u: number) => number> = {
  linear: (u) => u,
  ease: (u) => cubicBezier(u, 0.25, 0.1, 0.25, 1),
  "ease-in": (u) => cubicBezier(u, 0.42, 0, 1, 1),
  "ease-out": (u) => cubicBezier(u, 0, 0, 0.58, 1),
  "ease-in-out": (u) => cubicBezier(u, 0.42, 0, 0.58, 1),
};
function cubicBezier(u: number, x1: number, y1: number, x2: number, y2: number): number {
  let t = u;
  for (let k = 0; k < 8; k++) {
    const x = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t * t * x2 + t ** 3 - u;
    const d = 3 * (1 - t) ** 2 * x1 + 6 * (1 - t) * t * (x2 - x1) + 3 * t * t * (1 - x2);
    if (Math.abs(d) < 1e-9) break;
    t -= x / d;
  }
  return 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t * t * y2 + t ** 3;
}

type Mat = [number, number, number, number, number, number];
const IDENT: Mat = [1, 0, 0, 1, 0, 0];
const mul = (a: Mat, b: Mat): Mat => [
  a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1],
  a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3],
  a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5],
];

/** Parses an SVG/CSS transform list into a matrix; unknown functions are ignored. */
export function parseSvgTransform(text: string | undefined): Mat {
  let m: Mat = [...IDENT];
  if (!text) return m;
  for (const f of text.matchAll(/([a-zA-Z]+)\(([^)]*)\)/g)) {
    const args = f[2].split(/[\s,]+/).filter(Boolean).map((v) => parseFloat(v));
    const [a, b] = args;
    let n: Mat = [...IDENT];
    if (f[1] === "translate") n = [1, 0, 0, 1, a || 0, b || 0];
    else if (f[1] === "scale") n = [a ?? 1, 0, 0, b ?? a ?? 1, 0, 0];
    else if (f[1] === "scaleX") n = [a ?? 1, 0, 0, 1, 0, 0];
    else if (f[1] === "scaleY") n = [1, 0, 0, a ?? 1, 0, 0];
    else if (f[1] === "rotate") {
      const r = ((a || 0) * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
      n = [c, s, -s, c, 0, 0];
      if (args.length >= 3) n = mul(mul([1, 0, 0, 1, args[1], args[2]], n), [1, 0, 0, 1, -args[1], -args[2]]);
    } else if (f[1] === "matrix" && args.length === 6) n = args as Mat;
    else if (f[1] === "skewX") n = [1, 0, Math.tan(((a || 0) * Math.PI) / 180), 1, 0, 0];
    else if (f[1] === "skewY") n = [1, Math.tan(((a || 0) * Math.PI) / 180), 0, 1, 0, 0];
    m = mul(m, n);
  }
  return m;
}

const fmt = (n: number) => String(Math.round(n * 1000) / 1000);
const matText = (m: Mat) => `matrix(${m.map(fmt).join(" ")})`;

/** Interpolates two CSS transform lists component-wise (same functions, as the library emits). */
function interpolateTransform(a: string, b: string, u: number): Mat {
  const fa = [...a.matchAll(/([a-zA-Z]+)\(([^)]*)\)/g)];
  const fb = [...b.matchAll(/([a-zA-Z]+)\(([^)]*)\)/g)];
  if (fa.length !== fb.length || fa.some((f, i) => f[1] !== fb[i][1])) {
    // Fall back to matrix interpolation.
    const ma = parseSvgTransform(a), mb = parseSvgTransform(b);
    return ma.map((v, i) => v + (mb[i] - v) * u) as Mat;
  }
  const text = fa.map((f, i) => {
    const va = f[2].split(/[\s,]+/).filter(Boolean).map(parseFloat);
    const vb = fb[i][2].split(/[\s,]+/).filter(Boolean).map(parseFloat);
    const unit = /deg/.test(f[2]) ? "deg" : /px/.test(f[2]) ? "px" : "";
    return `${f[1]}(${va.map((v, k) => fmt(v + ((vb[k] ?? v) - v) * u) + unit).join(" ")})`;
  }).join(" ");
  return parseSvgTransform(text);
}

interface AnimationSpec { name: string; duration: number; delay: number; easing: string; iterations: number }
function parseAnimation(text: string): AnimationSpec | undefined {
  const parts = text.trim().split(/\s+/);
  let name = "", duration = 0, delay = 0, easing = "ease", iterations = 1, times = 0;
  for (const p of parts) {
    if (/^-?[\d.]+m?s$/.test(p)) { const v = parseFloat(p) * (p.endsWith("ms") ? 0.001 : 1); if (times++ === 0) duration = v; else delay = v; }
    else if (p === "infinite") iterations = Infinity;
    else if (/^[\d.]+$/.test(p)) iterations = parseFloat(p);
    else if (EASINGS[p] || p.startsWith("cubic-bezier")) easing = p;
    else if (!["both", "forwards", "backwards", "none", "normal", "alternate", "reverse", "running", "paused"].includes(p)) name = p;
  }
  return name && duration > 0 ? { name, duration, delay, easing, iterations } : undefined;
}

function sampleKeyframes(frames: Keyframe[], spec: AnimationSpec, time: number): Record<string, string> {
  const local = time - spec.delay;
  let phase: number;
  if (local <= 0) phase = 0;
  else if (spec.iterations === Infinity) phase = (local % spec.duration) / spec.duration;
  else phase = Math.min(local / spec.duration, spec.iterations) % 1 || (local >= spec.duration * spec.iterations ? 1 : 0);
  if (phase === 0 && local > 0 && spec.iterations !== Infinity && local >= spec.duration * spec.iterations) phase = 1;
  let lo = frames[0], hi = frames[frames.length - 1];
  for (let i = 0; i < frames.length - 1; i++) if (phase >= frames[i].at && phase <= frames[i + 1].at) { lo = frames[i]; hi = frames[i + 1]; break; }
  if (phase <= frames[0].at) return frames[0].decls;
  if (phase >= frames[frames.length - 1].at) return frames[frames.length - 1].decls;
  const span = hi.at - lo.at || 1;
  const ease = EASINGS[spec.easing] ?? EASINGS.ease;
  const u = ease((phase - lo.at) / span);
  const out: Record<string, string> = { ...lo.decls };
  for (const [k, v] of Object.entries(hi.decls)) {
    const a = lo.decls[k];
    if (a === undefined) { out[k] = v; continue; }
    if (k === "transform") out[k] = matText(interpolateTransform(a, v, u));
    else if (/^-?[\d.]+$/.test(a) && /^-?[\d.]+$/.test(v)) out[k] = fmt(parseFloat(a) + (parseFloat(v) - parseFloat(a)) * u);
    else out[k] = u < 0.5 ? a : v;
  }
  return out;
}

// ---------------------------------------------------------------------------
// Baking
// ---------------------------------------------------------------------------

export interface BakeSvgOptions {
  /** Clip time in seconds (deterministic; loops wrap, one-shots hold the last pose). */
  time?: number;
  profile?: string | SvgProfile;
  catalog?: SvgCatalog;
  appearance?: SvgAppearance;
  face?: SvgFace;
  /** Prop state (`data-prop-state`), e.g. chuong-nghi-le `ring`. */
  state?: string;
  /** Id namespace prefix so several instances can share one frame. */
  namespace?: string;
}

export interface BakedSvg {
  /** Static markup: the original artwork with animation/appearance/face baked in. */
  markup: string;
  viewBox: [number, number, number, number];
  baseViewBox: [number, number, number, number];
  /** Socket name → point in the SVG's own coordinates at this time. */
  sockets: Record<string, [number, number]>;
}

const COLOR_VARS: Record<string, string> = {
  hair: "--appearance-hair-color", beard: "--appearance-beard-color", shirt: "--appearance-shirt",
  pants: "--appearance-pants", shoes: "--appearance-shoes", hat: "--appearance-hat-color",
};

/** Bakes one svg-nhan-vat document (clip, prop or effect) at `time` into static markup. */
export function bakeSvgMarkup(svg: string, options: BakeSvgOptions = {}): BakedSvg {
  const doc = parseXml(svg);
  const profile = resolveSvgProfile(options.profile, options.catalog);
  const appearance: SvgAppearance = { ...profile.appearance, ...options.appearance, colors: { ...profile.appearance?.colors, ...options.appearance?.colors } };
  const face: SvgFace = {
    expression: options.face?.expression ?? profile.expression ?? "auto",
    mouth: options.face?.mouth ?? profile.mouth ?? "auto",
    blink: options.face?.blink ?? profile.blink ?? "auto",
    complexion: options.face?.complexion ?? profile.complexion ?? "normal",
  };
  for (const field of ["hair", "hat", "beard", "outfit"] as const) if (appearance[field]) doc.attrs[`data-${field}`] = appearance[field]!;
  for (const [k, v] of Object.entries(face)) if (v) doc.attrs[`data-${k}`] = v;
  if (options.state) doc.attrs["data-prop-state"] = options.state;

  const styles: string[] = [];
  const collect = (n: XmlNode) => { for (const c of n.children) if (typeof c !== "string") { if (c.tag === "style") styles.push(c.children.join("")); else collect(c); } };
  collect(doc);
  const { rules, keyframes } = parseCss(styles.join("\n"));

  // Custom properties from rules keyed on the root's data attributes, then colour overrides.
  const vars: Record<string, string> = {};
  const rootId = doc.attrs.id;
  for (const rule of rules) {
    const sel = rule.selector;
    const dataConds = [...sel.matchAll(/\[data-([\w-]+)="([^"]*)"\]/g)];
    const isRootRule = dataConds.length > 0 && !/\s/.test(sel.replace(/\[[^\]]*\]/g, "").trim()) &&
      dataConds.every(([, k, v]) => doc.attrs[`data-${k}`] === v) &&
      (!sel.includes("#") || sel.includes(`#${rootId}`));
    if (isRootRule) for (const [k, v] of Object.entries(rule.decls)) if (k.startsWith("--")) vars[k] = v;
  }
  for (const [k, v] of Object.entries(appearance.colors ?? {})) if (v) vars[COLOR_VARS[k]] = v;

  const resolveVars = (value: string): string =>
    value.replace(/var\(\s*(--[\w-]+)\s*(?:,([^)]*))?\)/g, (_, name: string, fallback?: string) => {
      const v = vars[name] ?? fallback?.trim() ?? "";
      return v.includes("var(") ? resolveVars(v) : v;
    });

  const classRules = new Map<string, Record<string, string>>();
  for (const rule of rules) {
    const m = /^\.([\w-]+)$/.exec(rule.selector);
    if (m) classRules.set(m[1], { ...classRules.get(m[1]), ...rule.decls });
  }
  // State rules like `#id[data-prop-state="ring"] [data-prop-part="bell"]{animation:…}`.
  const partRules = new Map<string, Record<string, string>>();
  for (const rule of rules) {
    const m = /\[data-prop-state="([^"]*)"\]\s+\[data-prop-part="([^"]*)"\]$/.exec(rule.selector);
    if (m && doc.attrs["data-prop-state"] === m[1]) partRules.set(m[2], { ...partRules.get(m[2]), ...rule.decls });
  }

  const time = options.time ?? 0;
  const sockets: Record<string, [number, number]> = {};
  const ns = options.namespace ? `${options.namespace}-` : "";
  const DROP = new Set(["style", "metadata", "title", "desc"]);

  const walk = (node: XmlNode, parent: Mat): XmlNode | null => {
    if (DROP.has(node.tag)) return null;
    const style = parseDecls(node.attrs.style ?? "");
    const classes = (node.attrs.class ?? "").split(/\s+/).filter(Boolean);
    const fromClass: Record<string, string> = {};
    for (const c of classes) Object.assign(fromClass, classRules.get(c));
    const part = node.attrs["data-prop-part"];
    if (part && partRules.has(part)) Object.assign(fromClass, partRules.get(part));

    const display = resolveVars(style.display ?? fromClass.display ?? "");
    const visibility = resolveVars(style.visibility ?? fromClass.visibility ?? "");
    if (display === "none" || visibility === "hidden") return null;

    // Animated transform at this time, around the CSS transform-origin.
    let local = parseSvgTransform(node.attrs.transform);
    const animText = style.animation ?? fromClass.animation;
    if (animText) {
      const spec = parseAnimation(animText);
      const frames = spec && keyframes.get(spec.name);
      if (spec && frames?.length) {
        const sampled = sampleKeyframes(frames, spec, time);
        if (sampled.transform) {
          const originText = style["transform-origin"] ?? fromClass["transform-origin"] ?? "0px 0px";
          const [ox, oy] = originText.split(/\s+/).map((v) => parseFloat(v) || 0);
          const animated = mul(mul([1, 0, 0, 1, ox, oy], parseSvgTransform(sampled.transform)), [1, 0, 0, 1, -ox, -oy]);
          local = mul(local, animated);
        }
        if (sampled.opacity !== undefined) style.opacity = sampled.opacity;
      }
    }
    const world = mul(parent, local);
    if (node.attrs["data-socket"]) sockets[node.attrs["data-socket"]] = [world[4], world[5]];

    const attrs: Record<string, string> = {};
    for (const [k, v] of Object.entries(node.attrs)) {
      if (k === "class" || k === "style" || k.startsWith("data-") || k === "aria-labelledby" || k === "role") continue;
      attrs[k] = k === "id" && ns ? ns + v : resolveVars(v);
    }
    // Resolved inline style: keep paint, drop animation/display machinery.
    const kept: string[] = [];
    for (const [k, v] of Object.entries({ ...fromClass, ...style })) {
      if (["animation", "transform-origin", "display", "visibility"].includes(k) || k.startsWith("--")) continue;
      const resolved = resolveVars(v);
      if (resolved) kept.push(`${k}:${resolved}`);
    }
    if (kept.length) attrs.style = kept.join(";");
    if (local.some((v, i) => Math.abs(v - IDENT[i]) > 1e-9)) attrs.transform = matText(local);
    else delete attrs.transform;
    if (ns) {
      for (const k of Object.keys(attrs)) attrs[k] = attrs[k].replace(/url\(#([^)]+)\)/g, `url(#${ns}$1)`);
    }
    const children: (XmlNode | string)[] = [];
    for (const c of node.children) {
      if (typeof c === "string") { if (c.trim()) children.push(c); continue; }
      const baked = walk(c, world);
      if (baked) children.push(baked);
    }
    return { tag: node.tag, attrs, children };
  };

  const baked = walk(doc, IDENT);
  const vb = (doc.attrs.viewBox ?? "0 0 320 380").split(/[\s,]+/).map(Number) as [number, number, number, number];
  const base = (doc.attrs["data-base-view-box"] ?? doc.attrs.viewBox ?? "0 0 320 380").split(/[\s,]+/).map(Number) as [number, number, number, number];
  // Inner markup only: the scene places it with its own transform.
  const markup = baked ? baked.children.map((c) => (typeof c === "string" ? c : serialize(c))).join("") : "";
  return { markup, viewBox: vb, baseViewBox: base, sockets };
}
