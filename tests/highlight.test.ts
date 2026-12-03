import { describe, expect, it } from "vitest";
import { buildSegments } from "@/lib/highlight";

const err = (fragment: string) => ({ fragment, correction: "x", explanation: "y", type: "ortografia" as const });

describe("buildSegments", () => {
  it("reconstruye el texto completo", () => {
    const text = "Bueno, desde ahir tinc que estudiar desde casa.";
    const segments = buildSegments(text, [err("desde"), err("tinc que"), err("desde")]);
    expect(segments.map((s) => s.text).join("")).toBe(text);
    expect(segments.filter((s) => s.kind === "error")).toHaveLength(3);
  });

  it("ignora fragmentos que no existen y no solapa", () => {
    const segments = buildSegments("hola món", [err("adéu"), err("hola"), err("hola")]);
    expect(segments.filter((s) => s.kind === "error")).toHaveLength(1);
  });

  it("añade barbarismos automáticos sin solaparse con los de la IA", () => {
    const text = "Bueno, vale.";
    const segments = buildSegments(text, [err("Bueno")], [
      { start: 0, end: 5, suggestion: "bé" },
      { start: 7, end: 11, suggestion: "d'acord" },
    ]);
    expect(segments.map((s) => s.kind)).toEqual(["error", "text", "auto", "text"]);
  });
});
