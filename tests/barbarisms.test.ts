import { describe, expect, it } from "vitest";
import { detectBarbarisms, summarizeBarbarisms } from "@/lib/barbarisms";
import { BARBARISMES } from "@/data/barbarismes";

describe("diccionario de barbarismos", () => {
  it("tiene al menos 80 entradas con id único", () => {
    expect(BARBARISMES.length).toBeGreaterThanOrEqual(80);
    expect(new Set(BARBARISMES.map((b) => b.id)).size).toBe(BARBARISMES.length);
  });

  it("incluye los ejemplos obligatorios", () => {
    const ids = BARBARISMES.map((b) => b.id);
    for (const id of ["bueno", "vale", "pues", "entonces", "desde", "hasta", "luego", "apuntar-se"]) {
      expect(ids).toContain(id);
    }
  });

  it("todas las formas están en minúsculas y no vacías", () => {
    for (const entry of BARBARISMES) {
      for (const form of entry.forms) {
        expect(form.trim().length).toBeGreaterThan(0);
        expect(form).toBe(form.toLowerCase());
      }
    }
  });
});

describe("detectBarbarisms", () => {
  it("detecta castellanismos frecuentes con su posición", () => {
    const text = "Bueno, pues desde el dilluns hasta el divendres.";
    const found = detectBarbarisms(text, "valencia");
    expect(found.map((f) => f.entryId)).toEqual(["bueno", "pues", "desde", "hasta"]);
    expect(found[0]).toMatchObject({ match: "Bueno", start: 0, end: 5 });
    expect(text.slice(found[2].start, found[2].end)).toBe("desde");
  });

  it("usa la sugerencia propia de la variedad", () => {
    const [val] = detectBarbarisms("pues", "valencia");
    const [cat] = detectBarbarisms("pues", "catala_central");
    expect(val.suggestion).toContain("puix");
    expect(cat.suggestion).toBe("doncs");
  });

  it("prefiere la forma más larga y no solapa", () => {
    const found = detectBarbarisms("Hasta luego, Maria!", "catala_central");
    expect(found).toHaveLength(1);
    expect(found[0].entryId).toBe("hasta-luego");
  });

  it("detecta expresiones de varias palabras con espacios variables", () => {
    const found = detectBarbarisms("Tinc  que anar-hi i lo que diguen.", "valencia");
    expect(found.map((f) => f.entryId)).toEqual(["tenir-que", "lo-que"]);
  });

  it("respeta los límites de palabra", () => {
    // "vale" dentro de "equivalent" o "valent" no debe detectarse;
    // "lo que" tras guion ("fer-lo que") tampoco.
    const found = detectBarbarisms("És equivalent i valent. Cal fer-lo que siga.", "valencia");
    expect(found).toHaveLength(0);
  });

  it("no marca formas admitidas en la variedad (mentira en valencià)", () => {
    expect(detectBarbarisms("Això és mentira.", "valencia")).toHaveLength(0);
    expect(detectBarbarisms("Això és mentira.", "catala_central")).toHaveLength(1);
  });

  it("detecta apuntar-se y formas con apóstrofo tipográfico", () => {
    const found = detectBarbarisms("Vull apuntar-me al curs i m’he apuntat ja.", "valencia");
    expect(found.map((f) => f.entryId)).toEqual(["apuntar-se", "apuntar-se"]);
  });

  it("resume las coincidencias por forma", () => {
    const summary = summarizeBarbarisms(detectBarbarisms("Bueno, bueno, vale.", "valencia"));
    expect(summary).toEqual([
      { form: "Bueno", suggestion: "bé / bo", count: 2 },
      { form: "vale", suggestion: "d'acord / entesos", count: 1 },
    ]);
  });
});
