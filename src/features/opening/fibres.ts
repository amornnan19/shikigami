import { STAGE_HEIGHT, STAGE_WIDTH } from "./machine";

export function fibrePaths() {
  let seed = 115;
  const next = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  let thin = "";
  let thick = "";
  for (let i = 0; i < 130; i++) {
    const x = next() * STAGE_WIDTH;
    const y = next() * STAGE_HEIGHT;
    const length = 18 + next() * 66;
    const angle = next() * Math.PI;
    const bend = (next() - 0.5) * length * 0.5;
    const dx = Math.cos(angle) * length;
    const dy = Math.sin(angle) * length;
    const cx = x + dx / 2 - Math.sin(angle) * bend;
    const cy = y + dy / 2 + Math.cos(angle) * bend;
    const strand = `M${x.toFixed(1)} ${y.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
    if (i % 3) thin += strand;
    else thick += strand;
  }
  return { thin, thick };
}
