import React, { useMemo, useRef, useState } from 'react';
import { Triangle, Eye, CheckCircle2, AlertCircle } from 'lucide-react';
import { clamp, computeTriangleMetrics, Point2D } from '../math/geometry';
import { MathTex } from '../components/MathTex';

const SCALE = 40; // 40px = 1 unit

export const TriangleExplorerPage: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [A, setA] = useState<Point2D>({ x: 300, y: 90 });
  const [B, setB] = useState<Point2D>({ x: 160, y: 310 });
  const [C, setC] = useState<Point2D>({ x: 460, y: 310 });
  const [dragging, setDragging] = useState<'A' | 'B' | 'C' | null>(null);

  const [showProof180, setShowProof180] = useState(true);
  const [proofFold, setProofFold] = useState(85); // 0 to 100%
  const [showExterior, setShowExterior] = useState(false);
  const [showPythagoras, setShowPythagoras] = useState(false);

  const metrics = useMemo(() => computeTriangleMetrics(A, B, C, SCALE), [A, B, C]);

  const toSvgCoords = (clientX: number, clientY: number): Point2D => {
    const svg = svgRef.current;
    if (!svg) return { x: 320, y: 210 };
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 640;
    const y = ((clientY - rect.top) / rect.height) * 420;
    return {
      x: clamp(Math.round(x / 5) * 5, 40, 600),
      y: clamp(Math.round(y / 5) * 5, 40, 380),
    };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragging) return;
    const pt = toSvgCoords(e.clientX, e.clientY);
    if (dragging === 'A') setA(pt);
    if (dragging === 'B') setB(pt);
    if (dragging === 'C') setC(pt);
  };

  const applyPreset = (preset: 'equilateral' | 'isosceles' | 'scalene' | 'right' | 'obtuse') => {
    setShowPythagoras(preset === 'right');
    if (preset === 'equilateral') {
      const side = 220;
      const h = (side * Math.sqrt(3)) / 2;
      setB({ x: 210, y: 320 });
      setC({ x: 210 + side, y: 320 });
      setA({ x: 320, y: Math.round(320 - h) });
    } else if (preset === 'isosceles') {
      setA({ x: 320, y: 90 });
      setB({ x: 200, y: 320 });
      setC({ x: 440, y: 320 });
    } else if (preset === 'scalene') {
      setA({ x: 240, y: 100 });
      setB({ x: 140, y: 320 });
      setC({ x: 490, y: 290 });
    } else if (preset === 'right') {
      // Exact 3-4-5 scaled by 40px => 120px and 160px
      setB({ x: 200, y: 320 });
      setC({ x: 360, y: 320 });
      setA({ x: 200, y: 200 });
    } else if (preset === 'obtuse') {
      setA({ x: 120, y: 150 });
      setB({ x: 220, y: 320 });
      setC({ x: 480, y: 320 });
    }
  };

  // Compute foot of altitude from A onto line BC
  const altitudeFoot = useMemo(() => {
    const dx = C.x - B.x;
    const dy = C.y - B.y;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-6) return B;
    const t = ((A.x - B.x) * dx + (A.y - B.y) * dy) / lenSq;
    return { x: B.x + t * dx, y: B.y + t * dy };
  }, [A, B, C]);

  // Parallel line through A parallel to BC for 180° proof
  const parallelLinePoints = useMemo(() => {
    const dx = C.x - B.x;
    const dy = C.y - B.y;
    const len = Math.hypot(dx, dy) || 1;
    const ux = (dx / len) * 180;
    const uy = (dy / len) * 180;
    return {
      left: { x: A.x - ux, y: A.y - uy },
      right: { x: A.x + ux, y: A.y + uy },
    };
  }, [A, B, C]);

  // Helper to build SVG wedge arc path for an angle
  const makeAngleWedge = (
    vertex: Point2D,
    p1: Point2D,
    p2: Point2D,
    radius = 28
  ): string => {
    const a1 = Math.atan2(p1.y - vertex.y, p1.x - vertex.x);
    const a2 = Math.atan2(p2.y - vertex.y, p2.x - vertex.x);
    let diff = a2 - a1;
    while (diff <= -Math.PI) diff += 2 * Math.PI;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    const sweep = diff >= 0 ? 1 : 0;
    const x1 = vertex.x + radius * Math.cos(a1);
    const y1 = vertex.y + radius * Math.sin(a1);
    const x2 = vertex.x + radius * Math.cos(a2);
    const y2 = vertex.y + radius * Math.sin(a2);
    return `M ${vertex.x} ${vertex.y} L ${x1} ${y1} A ${radius} ${radius} 0 0 ${sweep} ${x2} ${y2} Z`;
  };

  // Translated B and C wedges sliding toward A along fold progress (0..1)
  const f = proofFold / 100;
  const shiftedB = { x: B.x + (A.x - B.x) * f, y: B.y + (A.y - B.y) * f };
  const shiftedC = { x: C.x + (A.x - C.x) * f, y: C.y + (A.y - C.y) * f };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Triangle Explorer</h1>
          <p className="text-sm text-slate-400 mt-1">
            Drag any vertex A, B, or C to see classification, properties, and the 180° proof update live
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'equilateral', label: 'Equilateral' },
              { id: 'isosceles', label: 'Isosceles' },
              { id: 'scalene', label: 'Scalene' },
              { id: 'right', label: 'Right (3-4-5)' },
              { id: 'obtuse', label: 'Obtuse' },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id)}
              className="px-3 py-1.5 rounded-lg border border-slate-700 bg-[#0D1424] hover:bg-slate-800 text-xs font-medium text-slate-200 transition-colors whitespace-nowrap shrink-0"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Interactive Triangle Stage */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-xl border border-slate-800 bg-[#070B14] p-3">
            <svg
              ref={svgRef}
              viewBox="0 0 640 420"
              data-testid="triangle-explorer-svg"
              className="w-full h-auto rounded-lg bg-[#070B14] touch-none select-none cursor-crosshair"
              onPointerMove={handlePointerMove}
              onPointerUp={() => setDragging(null)}
              onPointerLeave={() => setDragging(null)}
            >
              <defs>
                <pattern id="triGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(148,163,184,0.1)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="640" height="420" fill="url(#triGrid)" />

              {/* Pythagoras side squares when enabled */}
              {showPythagoras && (
                <g opacity="0.25">
                  <rect
                    x={Math.min(B.x, C.x)}
                    y={C.y}
                    width={Math.abs(C.x - B.x)}
                    height={Math.min(80, Math.abs(C.x - B.x))}
                    fill="#3B82F6"
                    stroke="#60A5FA"
                  />
                  <rect
                    x={B.x - Math.min(80, Math.abs(B.y - A.y))}
                    y={Math.min(A.y, B.y)}
                    width={Math.min(80, Math.abs(B.y - A.y))}
                    height={Math.abs(B.y - A.y)}
                    fill="#8B5CF6"
                    stroke="#A78BFA"
                  />
                </g>
              )}

              {/* Parallel Line XY through A for 180° proof */}
              {showProof180 && (
                <g>
                  <line
                    x1={parallelLinePoints.left.x}
                    y1={parallelLinePoints.left.y}
                    x2={parallelLinePoints.right.x}
                    y2={parallelLinePoints.right.y}
                    stroke="#F59E0B"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                  <text
                    x={parallelLinePoints.left.x}
                    y={parallelLinePoints.left.y - 12}
                    fill="#FBBF24"
                    fontSize="11"
                  >
                    XY ∥ BC
                  </text>
                  <text
                    x={parallelLinePoints.right.x}
                    y={parallelLinePoints.right.y - 12}
                    fill="#FBBF24"
                    fontSize="11"
                    textAnchor="end"
                  >
                    180° straight line
                  </text>
                </g>
              )}

              {/* Exterior extension past C */}
              {showExterior && (
                <g>
                  <line
                    x1={C.x}
                    y1={C.y}
                    x2={C.x + (C.x - B.x) * 0.55}
                    y2={C.y + (C.y - B.y) * 0.55}
                    stroke="#10B981"
                    strokeWidth="2.5"
                    strokeDasharray="5 4"
                  />
                  <text
                    x={C.x + 28}
                    y={C.y - 12}
                    fill="#34D399"
                    fontSize="12"
                    fontWeight="600"
                  >
                    Ext = {(180 - metrics.angleC).toFixed(1)}°
                  </text>
                </g>
              )}

              {/* Altitude line from A to base BC */}
              <line
                x1={A.x}
                y1={A.y}
                x2={altitudeFoot.x}
                y2={altitudeFoot.y}
                stroke="rgba(148,163,184,0.45)"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />

              {/* Triangle fill */}
              <polygon
                points={`${A.x},${A.y} ${B.x},${B.y} ${C.x},${C.y}`}
                fill="rgba(59, 130, 246, 0.16)"
                stroke="#38BDF8"
                strokeWidth="2.5"
              />

              {/* Angle wedges */}
              <path d={makeAngleWedge(A, B, C, 30)} fill="rgba(56, 189, 248, 0.45)" />
              <path d={makeAngleWedge(B, A, C, 30)} fill="rgba(139, 92, 246, 0.45)" />
              <path d={makeAngleWedge(C, A, B, 30)} fill="rgba(16, 185, 129, 0.45)" />

              {/* Animated sliding copies of ∠B and ∠C up to A for 180° proof */}
              {showProof180 && (
                <g opacity={0.85}>
                  <path
                    d={makeAngleWedge(
                      shiftedB,
                      { x: shiftedB.x + (A.x - B.x), y: shiftedB.y + (A.y - B.y) },
                      { x: shiftedB.x + (C.x - B.x), y: shiftedB.y + (C.y - B.y) },
                      30
                    )}
                    fill="rgba(139, 92, 246, 0.5)"
                    stroke="#A78BFA"
                    strokeWidth="1"
                    transform={
                      f > 0
                        ? `rotate(180 ${shiftedB.x} ${shiftedB.y})`
                        : undefined
                    }
                  />
                  <path
                    d={makeAngleWedge(
                      shiftedC,
                      { x: shiftedC.x + (A.x - C.x), y: shiftedC.y + (A.y - C.y) },
                      { x: shiftedC.x + (B.x - C.x), y: shiftedC.y + (B.y - C.y) },
                      30
                    )}
                    fill="rgba(16, 185, 129, 0.5)"
                    stroke="#34D399"
                    strokeWidth="1"
                    transform={
                      f > 0
                        ? `rotate(180 ${shiftedC.x} ${shiftedC.y})`
                        : undefined
                    }
                  />
                </g>
              )}

              {/* Side length labels */}
              <text
                x={(B.x + C.x) / 2}
                y={(B.y + C.y) / 2 + 18}
                fill="#93C5FD"
                fontSize="12"
                textAnchor="middle"
              >
                a = {metrics.sideA.toFixed(2)}
              </text>
              <text
                x={(A.x + C.x) / 2 + 18}
                y={(A.y + C.y) / 2}
                fill="#93C5FD"
                fontSize="12"
              >
                b = {metrics.sideB.toFixed(2)}
              </text>
              <text
                x={(A.x + B.x) / 2 - 22}
                y={(A.y + B.y) / 2}
                fill="#93C5FD"
                fontSize="12"
                textAnchor="end"
              >
                c = {metrics.sideC.toFixed(2)}
              </text>

              {/* Draggable Vertices */}
              {(
                [
                  { id: 'A', pt: A, angle: metrics.angleA, color: '#38BDF8' },
                  { id: 'B', pt: B, angle: metrics.angleB, color: '#A78BFA' },
                  { id: 'C', pt: C, angle: metrics.angleC, color: '#34D399' },
                ] as const
              ).map(({ id, pt, angle, color }) => (
                <g
                  key={id}
                  onPointerDown={() => setDragging(id)}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <circle cx={pt.x} cy={pt.y} r={10} fill="#0B1120" stroke={color} strokeWidth="2.5" />
                  <text x={pt.x + 13} y={pt.y - 8} fill="#F1F5F9" fontSize="12" fontWeight="700">
                    {id} ({angle.toFixed(1)}°)
                  </text>
                </g>
              ))}
            </svg>
          </div>

          {/* Proof & Overlay Controls */}
          <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setShowProof180((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  showProof180
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-slate-900 border-slate-700 text-slate-300'
                }`}
              >
                <Eye className="w-3.5 h-3.5" /> 180° Visual Proof
              </button>
              <button
                type="button"
                onClick={() => setShowExterior((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  showExterior
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                    : 'bg-slate-900 border-slate-700 text-slate-300'
                }`}
              >
                Exterior Angle
              </button>
              <button
                type="button"
                onClick={() => setShowPythagoras((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  showPythagoras
                    ? 'bg-violet-500/20 border-violet-400 text-violet-200'
                    : 'bg-slate-900 border-slate-700 text-slate-300'
                }`}
              >
                Pythagorean Squares
              </button>
            </div>

            {showProof180 && (
              <label className="flex items-center gap-3 text-xs text-slate-300">
                <span>Slide ∠B & ∠C to Vertex A</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={proofFold}
                  onChange={(e) => setProofFold(Number(e.target.value))}
                  className="w-32 lab-slider"
                />
                <span className="font-mono text-amber-300 w-9 tabular-nums">{proofFold}%</span>
              </label>
            )}
          </div>
        </div>

        {/* Live Telemetry & Proof Column */}
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Triangle className="w-4 h-4 text-cyan-400" />
              <h2 className="text-base font-semibold text-slate-100">Live Classification & Metrics</h2>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-1">
              <div className="text-xs text-slate-400">Triangle Type</div>
              <div className="text-lg font-semibold text-cyan-300">
                {metrics.angleType} · {metrics.sideType}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3">
                <div className="text-slate-400">Area (½bh)</div>
                <div className="text-lg font-mono font-semibold text-slate-100 tabular-nums mt-0.5">
                  {metrics.area.toFixed(2)} u²
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3">
                <div className="text-slate-400">Perimeter (a+b+c)</div>
                <div className="text-lg font-mono font-semibold text-slate-100 tabular-nums mt-0.5">
                  {metrics.perimeter.toFixed(2)} u
                </div>
              </div>
            </div>

            {/* Angle Sum Live Verification */}
            <div className="rounded-lg border border-blue-500/25 bg-blue-950/20 p-3.5 space-y-2">
              <div className="text-xs font-medium text-cyan-300">Interior Angle Sum Property</div>
              <div className="font-mono text-xs text-slate-200 tabular-nums">
                {metrics.angleA.toFixed(1)}° + {metrics.angleB.toFixed(1)}° + {metrics.angleC.toFixed(1)}° ={' '}
                <span className="text-emerald-300 font-semibold">
                  {(metrics.angleA + metrics.angleB + metrics.angleC).toFixed(1)}°
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                By drawing XY ∥ BC through A, alternate interior angles copy ∠B and ∠C right beside ∠A along a straight 180° line.
              </p>
            </div>

            {/* Triangle Inequality */}
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-medium text-slate-200">
                {metrics.inequalityHolds ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                )}
                <span>Triangle Inequality</span>
              </div>
              <div className="font-mono text-slate-400 tabular-nums">
                a + b = {(metrics.sideA + metrics.sideB).toFixed(2)} &gt; c ({metrics.sideC.toFixed(2)})
              </div>
            </div>

            {/* Pythagoras check */}
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 text-xs space-y-1.5">
              <div className="font-medium text-violet-300">Pythagorean Relation</div>
              <MathTex latex="a^2 + b^2 \; vs \; c^2" />
              <div className="font-mono text-slate-300 tabular-nums">
                {metrics.angleType === 'Right-angled'
                  ? 'Exact Right Triangle: leg₁² + leg₂² = hypotenuse²!'
                  : metrics.angleType === 'Acute'
                  ? 'Acute: shorter² + middle² > longest²'
                  : 'Obtuse: shorter² + middle² < longest²'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
