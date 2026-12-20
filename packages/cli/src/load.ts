import { readFileSync } from "node:fs";
import type { SvgCatalog } from "@anime-studio/core";
import { dirname, resolve } from "node:path";
import { type Issue, type LipsyncDoc, type SceneAssets, type SceneDoc, type ToonDoc, migrateDocument } from "@anime-studio/core";

/** Reads a JSON file; an animeStudio document of an older format version is migrated to the current one. */
export const readJson = (path: string): unknown => migrateDocument(JSON.parse(readFileSync(path, "utf8"))).doc;

/** Loads the characters and lip sync files referenced by a scene (paths relative to the scene). Throws on the first file that cannot be read. */
export function loadSceneAssets(scenePath: string, scene: SceneDoc): SceneAssets {
  const { assets, issues } = tryLoadSceneAssets(scenePath, scene);
  if (issues.length) throw new Error(`${issues[0].path}: ${issues[0].message}`);
  return assets;
}

/**
 * Loads a scene's assets, reporting every file that cannot be read or parsed as an issue at
 * `characters.<id>` / `lipsync.<id>` instead of throwing (for `toon validate`).
 */
export function tryLoadSceneAssets(scenePath: string, scene: SceneDoc): { assets: SceneAssets; issues: Issue[] } {
  const base = dirname(resolve(scenePath));
  const issues: Issue[] = [];
  const load = <T>(section: "characters" | "lipsync", id: string, rel: string): T | undefined => {
    try {
      return readJson(resolve(base, rel)) as T;
    } catch (e) {
      issues.push({ path: `${section}.${id}`, message: `cannot load "${rel}": ${(e as Error).message}`, severity: "error" });
      return undefined;
    }
  };
  const characters: Record<string, ToonDoc> = {};
  for (const [id, path] of Object.entries(scene.characters ?? {})) {
    const doc = load<ToonDoc>("characters", id, path);
    if (doc) characters[id] = doc;
  }
  const lipsync: Record<string, LipsyncDoc> = {};
  for (const [id, path] of Object.entries(scene.lipsync ?? {})) {
    const doc = load<LipsyncDoc>("lipsync", id, path);
    if (doc) lipsync[id] = doc;
  }
  const svgAssets: Record<string, string> = {};
  for (const [id, path] of Object.entries(scene.svgAssets ?? {})) {
    try {
      svgAssets[id] = readFileSync(resolve(base, path), "utf8");
    } catch (e) {
      issues.push({ path: `svgAssets.${id}`, message: `cannot load "${path}": ${(e as Error).message}`, severity: "error" });
    }
  }
  let svgCatalog: SvgCatalog | undefined;
  if (scene.svgCatalog) {
    try {
      svgCatalog = JSON.parse(readFileSync(resolve(base, scene.svgCatalog), "utf8")) as SvgCatalog;
    } catch (e) {
      issues.push({ path: "svgCatalog", message: `cannot load "${scene.svgCatalog}": ${(e as Error).message}`, severity: "error" });
    }
  }
  return { assets: { characters, lipsync, svgAssets, svgCatalog }, issues };
}
