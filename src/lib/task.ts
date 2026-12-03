/** Las instrucciones guardan el título en la primera línea, seguido de una línea en blanco. */
export function splitInstructions(instructions: string): { title: string; body: string } {
  const idx = instructions.indexOf("\n\n");
  if (idx === -1) return { title: instructions.slice(0, 80), body: instructions };
  return { title: instructions.slice(0, idx).trim(), body: instructions.slice(idx + 2).trim() };
}
