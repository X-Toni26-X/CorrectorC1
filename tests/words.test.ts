import { describe, expect, it } from "vitest";
import { countWords, wordRangePenalty, wordRangeStatus } from "@/lib/words";

describe("countWords", () => {
  it("devuelve 0 para texto vacío o solo espacios", () => {
    expect(countWords("")).toBe(0);
    expect(countWords("   \n\t ")).toBe(0);
  });

  it("cuenta palabras separadas por espacios y saltos de línea", () => {
    expect(countWords("Benvolgut senyor,\n\nli escric per")).toBe(5);
  });

  it("cuenta apostrofadas y con guion como una sola palabra", () => {
    expect(countWords("l'home dóna-li d'acord porta-ho")).toBe(4);
    expect(countWords("l’home")).toBe(1);
  });

  it("no cuenta la puntuación suelta", () => {
    expect(countWords("Hola — com estàs ? « bé »")).toBe(4);
  });

  it("cuenta números y palabras con punto volado", () => {
    expect(countWords("En 2025 el col·legi tenia 300 alumnes")).toBe(7);
  });
});

describe("wordRangeStatus y wordRangePenalty", () => {
  it("dentro del rango no penaliza", () => {
    expect(wordRangeStatus(220, 200, 250).status).toBe("ok");
    expect(wordRangePenalty(200, 200, 250)).toBe(0);
    expect(wordRangePenalty(250, 200, 250)).toBe(0);
  });

  it("penaliza de forma proporcional por debajo", () => {
    expect(wordRangeStatus(190, 200, 250)).toMatchObject({ status: "under", deviationPct: 5 });
    expect(wordRangePenalty(190, 200, 250)).toBe(0.5);
    expect(wordRangePenalty(160, 200, 250)).toBe(1);
    expect(wordRangePenalty(110, 200, 250)).toBe(2);
    expect(wordRangePenalty(50, 200, 250)).toBe(3);
  });

  it("penaliza de forma proporcional por encima", () => {
    expect(wordRangePenalty(270, 200, 250)).toBe(0.5);
    expect(wordRangePenalty(300, 200, 250)).toBe(1);
    expect(wordRangePenalty(400, 200, 250)).toBe(3);
  });
});
