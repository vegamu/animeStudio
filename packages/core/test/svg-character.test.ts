import { describe, expect, it } from "vitest";
import { bakeSvgMarkup, LANG_HA_PROFILES, resolveSvgProfile } from "../src/svgCharacter";
import { compileScene } from "../src/scene/compile";
import { evaluateScene } from "../src/scene/evaluate";
import type { SceneDoc } from "../src/format/schema";

/** A miniature svg-nhan-vat clip: CSS keyframes, appearance/face variables, a hand socket. */
const CLIP = `<?xml version="1.0" encoding="utf-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="-64 -64 448 508" id="nv-10-dong-test" data-hair="none" data-hat="none" data-beard="none" data-outfit="none" data-base-view-box="0 0 320 380" data-expression="auto" data-mouth="auto" data-blink="auto" data-complexion="normal">
<title>Test</title>
<style>
.nv-bone { transform-origin: 0px 0px; }
.nv-root-anim { animation: nv-root-kf 2s ease-in-out infinite; }
@keyframes nv-root-kf { 0% { transform: translate(0px, 0px); } 50% { transform: translate(0px, 10px); } 100% { transform: translate(0px, 0px); } }
[data-expression="auto"]{--film-expression-so-hai:none;--film-native:inline;}
[data-expression="so-hai"]{--film-expression-so-hai:inline;--film-native:none;}
[data-hat="none"]{--appearance-hat-phoc-dau:none;}
[data-hat="phoc-dau"]{--appearance-hat-phoc-dau:inline;}
</style>
<g class="nv-bone nv-root-anim" data-rig-class="bone root-anim">
  <circle cx="160" cy="100" r="74" fill="#FFFFFF" stroke="#000000"/>
  <g style="display:var(--film-native,inline)"><circle cx="140" cy="100" r="6" fill="#000"/></g>
  <g style="display:var(--film-expression-so-hai,none)"><path d="M130 90 L150 110" stroke="#000"/></g>
  <g style="display:var(--appearance-hat-phoc-dau,none)"><rect x="80" y="10" width="160" height="20" fill="var(--appearance-hat-color,#111111)"/></g>
  <g transform="translate(0 48)" data-socket="hand-right"/>
</g>
</svg>`;

describe("bakeSvgMarkup (svg-nhan-vat)", () => {
  it("samples CSS keyframes deterministically at clip time", () => {
    const at0 = bakeSvgMarkup(CLIP, { time: 0 });
    const atHalf = bakeSvgMarkup(CLIP, { time: 1 });
    const atLoop = bakeSvgMarkup(CLIP, { time: 2 });
    expect(atHalf.markup).toContain("matrix(1 0 0 1 0 10)");
    expect(atLoop.markup).toBe(at0.markup);
    expect(at0.markup).not.toContain("@keyframes");
    expect(at0.markup).not.toContain("<style");
  });

  it("selects face and appearance through data attributes, dropping hidden variants", () => {
    const scared = bakeSvgMarkup(CLIP, { face: { expression: "so-hai" }, appearance: { hat: "phoc-dau", colors: { hat: "#232B33" } } });
    expect(scared.markup).toContain("M130 90");
    expect(scared.markup).not.toContain('cx="140"');
    expect(scared.markup).toContain('fill="#232B33"');
    const plain = bakeSvgMarkup(CLIP, {});
    expect(plain.markup).toContain('cx="140"');
    expect(plain.markup).not.toContain("M130 90");
  });

  it("reports hand sockets in SVG coordinates, moved by the animation", () => {
    expect(bakeSvgMarkup(CLIP, { time: 0 }).sockets["hand-right"]).toEqual([0, 48]);
    expect(bakeSvgMarkup(CLIP, { time: 1 }).sockets["hand-right"]).toEqual([0, 58]);
  });

  it("resolves làng Hạ profiles and rejects unknown ones", () => {
    expect(Object.keys(LANG_HA_PROFILES)).toEqual(["ti", "ba-ca", "ong-do", "bac-mo", "dan-lang"]);
    expect(resolveSvgProfile("ong-do").appearance?.hat).toBe("phoc-dau");
    expect(() => resolveSvgProfile("khong-co")).toThrow(/unknown profile/);
  });

  it("renders svgActors in a scene with a prop on the hand socket", () => {
    const doc = {
      format: "toon-scene", version: 1, width: 1080, height: 1920, fps: 30, duration: 2,
      characters: {},
      svgAssets: { "dong-test": "dong-test.svg", chuong: "chuong.svg" },
      svgActors: [{
        id: "ti", clip: "dong-test", profile: "ti", x: 540, y: 1400, scale: 2,
        face: { expression: "so-hai", mouth: "closed" },
        props: [{ asset: "chuong", state: "ring", hand: "hand-right", grip: [100, 50] }],
      }],
    } as unknown as SceneDoc;
    const prop = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" id="nv-14-chuong" data-prop-state="idle"><style>#nv-14-chuong[data-prop-state="ring"] [data-prop-part="bell"]{animation:nv-bell 0.35s ease-in-out infinite both;}@keyframes nv-bell{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}</style><g data-prop-part="bell"><circle cx="100" cy="150" r="40" fill="#C9A84C"/></g></svg>`;
    const scene = compileScene(doc, { characters: {}, svgAssets: { "dong-test": CLIP, chuong: prop } });
    const frame = evaluateScene(scene, 1);
    const markup = JSON.stringify(frame.nodes);
    expect(markup).toContain("svg-actor-ti");
    expect(markup).toContain("M130 90");
    expect(markup).toContain("#C9A84C");
  });
});
