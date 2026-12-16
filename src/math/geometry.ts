// Exact Euclidean 2D geometry engine for Triangle Explorer and Geometry Lab.

export interface Point2D {
  x: number;
  y: number;
}

export interface TriangleMetrics {
  sideA: number; // opposite A (BC)
  sideB: number; // opposite B (AC)
  sideC: number; // opposite C (AB)
  angleA: number; // degrees
  angleB: number; // degrees
  angleC: number; // degrees
  perimeter: number;
  area: number;
  sideType: 'Equilateral' | 'Isosceles' | 'Scalene';
  angleType: 'Acute' | 'Right-angled' | 'Obtuse';
  isDegenerate: boolean;
  inequalityHolds: boolean;
  pythagoreanDiff: number;
}

export function distance(p1: Point2D, p2: Point2D): number {
  return Math.hypot(p2.x - p1.x, p2.y - p1.y);
}

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function angleAtVertexDeg(prev: Point2D, vertex: Point2D, next: Point2D): number {
  const v1x = prev.x - vertex.x;
  const v1y = prev.y - vertex.y;
  const v2x = next.x - vertex.x;
  const v2y = next.y - vertex.y;
  const m1 = Math.hypot(v1x, v1y);
  const m2 = Math.hypot(v2x, v2y);
  if (m1 < 1e-9 || m2 < 1e-9) return 0;
  const cosTheta = clamp((v1x * v2x + v1y * v2y) / (m1 * m2), -1, 1);
  return (Math.acos(cosTheta) * 180) / Math.PI;
}

export function computeTriangleMetrics(
  A: Point2D,
  B: Point2D,
  C: Point2D,
  pixelsPerUnit = 40
): TriangleMetrics {
  const sideA = distance(B, C) / pixelsPerUnit;
  const sideB = distance(A, C) / pixelsPerUnit;
  const sideC = distance(A, B) / pixelsPerUnit;

  const areaPx = Math.abs(
    (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y)) / 2
  );
  const area = areaPx / (pixelsPerUnit * pixelsPerUnit);
  const perimeter = sideA + sideB + sideC;

  const isDegenerate = area < 0.02 || sideA < 0.05 || sideB < 0.05 || sideC < 0.05;

  const angleA = angleAtVertexDeg(B, A, C);
  const angleB = angleAtVertexDeg(A, B, C);
  const angleC = angleAtVertexDeg(A, C, B);

  // Side classification with practical tolerance for interactive dragging
  const eqTol = 0.12;
  const abEq = Math.abs(sideC - sideB) <= eqTol;
  const bcEq = Math.abs(sideA - sideC) <= eqTol;
  const acEq = Math.abs(sideA - sideB) <= eqTol;

  let sideType: TriangleMetrics['sideType'] = 'Scalene';
  if (abEq && bcEq && acEq) {
    sideType = 'Equilateral';
  } else if (abEq || bcEq || acEq) {
    sideType = 'Isosceles';
  }

  // Angle classification with 1.2° right-angle snap tolerance
  const maxAngle = Math.max(angleA, angleB, angleC);
  let angleType: TriangleMetrics['angleType'] = 'Acute';
  if (Math.abs(maxAngle - 90) <= 1.2) {
    angleType = 'Right-angled';
  } else if (maxAngle > 91.2) {
    angleType = 'Obtuse';
  }

  const sidesSorted = [sideA, sideB, sideC].sort((u, v) => u - v);
  const inequalityHolds = sidesSorted[0] + sidesSorted[1] > sidesSorted[2] + 1e-4;
  const pythagoreanDiff =
    sidesSorted[0] * sidesSorted[0] +
    sidesSorted[1] * sidesSorted[1] -
    sidesSorted[2] * sidesSorted[2];

  return {
    sideA,
    sideB,
    sideC,
    angleA,
    angleB,
    angleC,
    perimeter,
    area,
    sideType,
    angleType,
    isDegenerate,
    inequalityHolds,
    pythagoreanDiff,
  };
}

export function classifyAngleType(deg: number): string {
  if (Math.abs(deg) < 0.5) return 'Zero Angle';
  if (deg < 89.5) return 'Acute Angle';
  if (Math.abs(deg - 90) <= 0.5) return 'Right Angle';
  if (deg < 179.5) return 'Obtuse Angle';
  if (Math.abs(deg - 180) <= 0.5) return 'Straight Angle';
  return 'Reflex Angle';
}

export function getCentroid(pts: Point2D[]): Point2D {
  if (pts.length === 0) return { x: 0, y: 0 };
  const sum = pts.reduce((acc, p) => ({ x: acc.x + p.x, y: acc.y + p.y }), { x: 0, y: 0 });
  return { x: sum.x / pts.length, y: sum.y / pts.length };
}

export function computePolygonArea(pts: Point2D[], pixelsPerUnit = 40): number {
  if (pts.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const cur = pts[i];
    const next = pts[(i + 1) % pts.length];
    sum += cur.x * next.y - next.x * cur.y;
  }
  return Math.abs(sum) / 2 / (pixelsPerUnit * pixelsPerUnit);
}

export function computePolygonPerimeter(pts: Point2D[], pixelsPerUnit = 40): number {
  if (pts.length < 2) return 0;
  let perim = 0;
  for (let i = 0; i < pts.length; i++) {
    perim += distance(pts[i], pts[(i + 1) % pts.length]) / pixelsPerUnit;
  }
  return perim;
}
