export type Shape = "rectangle" | "circle" | "triangle" | "trapezoid";

export function areaInSquareMetres(shape: Shape, dimensions: string[]): number | null {
  const values = dimensions.map(Number);
  const expected = shape === "circle" ? 1 : shape === "trapezoid" ? 3 : 2;
  if (values.length !== expected || !values.every((n) => Number.isFinite(n) && n > 0)) return null;
  const [a, b, h] = values;
  const area = shape === "circle" ? Math.PI * a ** 2 : shape === "triangle" ? a * b / 2
    : shape === "trapezoid" ? (a + b) * h / 2 : a * b;
  return Number.isFinite(area) && area > 0 ? area : null;
}
