import React, { useMemo, useRef, useState } from 'react';
import { RotateCcw, Compass } from 'lucide-react';
import {
  angleAtVertexDeg,
  classifyAngleType,
  clamp,
  computePolygonArea,
  computePolygonPerimeter,
  distance,
  Point2D,
} from '../math/geometry';

type GeomMode = 'angles' | 'parallel' | 'polygons' | 'circle' | 'symmetry';

const PIXELS_PER_UNIT = 40;

export const GeometryLabPage: React.FC = () => {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [mode, setMode] = useState<GeomMode>('angles');
  const [draggingId, setDraggingId] = useState<string | null>(null);

  // Angle / Ray / Segment mode points
  const [rayA, setRayA] = useState<Point2D>({ x: 480, y: 260 });
  const [vertexO, setVertexO] = useState<Point2D>({ x: 240, y: 260 });
  const [rayB, setRayB] = useState<Point2D>({ x: 400, y: 120 });

  // Parallel & transversal handles
  const [transTop, setTransTop] = useState<Point2D>({ x: 420, y: 70 });
  const [transBot, setTransBot] = useState<Point2D>({ x: 220, y: 340 });

  // Polygon vertices (default quadrilateral)
  const [polyPts, setPolyPts] = useState<Point2D[]>([
    { x: 180, y: 120 },
    { x: 440, y: 120 },
    { x: 480, y: 290 },
    { x: 160, y: 290 },
  ]);

  // Circle radius handle
  const [circleEdge, setCircleEdge] = useState<Point2D>({ x: 440, y: 210 });
  const circleCenter: Point2D = { x: 320, y: 210 };

  // Symmetry points
  const [symPts, setSymPts] = useState<Point2D[]>([
    { x: 160, y: 120 },
    { x: 260, y: 160 },
    { x: 210, y: 290 },
  ]);

  const toSvgCoords = (clientX: number, clientY: number): Point2D => {
    const svg = svgRef.current;
    if (!svg) return { x: 320, y: 210 };
    const rect = svg.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 640;
    const y = ((clientY - rect.top) / rect.height) * 420;
    return { x: clamp(Math.round(x / 10) * 10, 30, 610), y: clamp(Math.round(y / 10) * 10, 30, 390) };
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingId) return;
    const pt = toSvgCoords(e.clientX, e.clientY);
    if (draggingId === 'rayA') setRayA(pt);
    else if (draggingId === 'vertexO') setVertexO(pt);
    else if (draggingId === 'rayB') setRayB(pt);
    else if (draggingId === 'transTop') setTransTop({ x: pt.x, y: 70 });
    else if (draggingId === 'transBot') setTransBot({ x: pt.x, y: 340 });
    else if (draggingId === 'circleEdge') setCircleEdge(pt);
    else if (draggingId.startsWith('poly-')) {
      const idx = Number(draggingId.split('-')[1]);
      setPolyPts((prev) => prev.map((p, i) => (i === idx ? pt : p)));
    } else if (draggingId.startsWith('sym-')) {
      const idx = Number(draggingId.split('-')[1]);
      setSymPts((prev) => prev.map((p, i) => (i === idx ? { ...pt, x: Math.min(pt.x, 300) } : p)));
    }
  };

  const angleDeg = useMemo(() => angleAtVertexDeg(rayA, vertexO, rayB), [rayA, vertexO, rayB]);
  const angleClass = classifyAngleType(angleDeg);

  // Parallel transversal angles (top line y=140, bottom line y=270)
  const transversalAngle = useMemo(() => {
    const dx = transTop.x - transBot.x;
    const dy = transBot.y - transTop.y;
    const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
    return Math.abs(deg);
  }, [transTop, transBot]);

  const polyArea = useMemo(() => computePolygonArea(polyPts, PIXELS_PER_UNIT), [polyPts]);
  const polyPerim = useMemo(() => computePolygonPerimeter(polyPts, PIXELS_PER_UNIT), [polyPts]);

  const circleRadius = useMemo(
    () => Math.max(0.5, distance(circleCenter, circleEdge) / PIXELS_PER_UNIT),
    [circleEdge]
  );

  const loadPolygonPreset = (shape: 'square' | 'rectangle' | 'parallelogram' | 'pentagon') => {
    if (shape === 'square') {
      setPolyPts([
        { x: 220, y: 110 },
        { x: 420, y: 110 },
        { x: 420, y: 310 },
        { x: 220, y: 310 },
      ]);
    } else if (shape === 'rectangle') {
      setPolyPts([
        { x: 160, y: 130 },
        { x: 480, y: 130 },
        { x: 480, y: 290 },
        { x: 160, y: 290 },
      ]);
    } else if (shape === 'parallelogram') {
      setPolyPts([
        { x: 210, y: 130 },
        { x: 470, y: 130 },
        { x: 410, y: 290 },
        { x: 150, y: 290 },
      ]);
    } else {
      setPolyPts([
        { x: 320, y: 80 },
        { x: 460, y: 180 },
        { x: 400, y: 330 },
        { x: 240, y: 330 },
        { x: 180, y: 180 },
      ]);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Geometry Laboratory</h1>
          <p className="text-sm text-slate-400 mt-1">
            Drag vertices and lines to explore angles, parallel transversals, polygons, circles, and symmetry
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0D1424] border border-slate-800">
          {(
            [
              { id: 'angles', label: 'Rays & Angles' },
              { id: 'parallel', label: 'Parallel Lines' },
              { id: 'polygons', label: 'Polygons' },
              { id: 'circle', label: 'Circle' },
              { id: 'symmetry', label: 'Symmetry' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setMode(item.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                mode === item.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Geometry Canvas */}
        <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-[#070B14] p-3">
          <svg
            ref={svgRef}
            viewBox="0 0 640 420"
            className="w-full h-auto rounded-lg bg-[#070B14] touch-none select-none cursor-crosshair"
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDraggingId(null)}
            onPointerLeave={() => setDraggingId(null)}
          >
            {/* Coordinate grid */}
            <defs>
              <pattern id="geomGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="640" height="420" fill="url(#geomGrid)" />

            {mode === 'angles' && (
              <g>
                {/* Protractor faint circle */}
                <circle
                  cx={vertexO.x}
                  cy={vertexO.y}
                  r={70}
                  fill="rgba(56,189,248,0.06)"
                  stroke="rgba(56,189,248,0.25)"
                  strokeDasharray="4 4"
                />
                <line x1={vertexO.x} y1={vertexO.y} x2={rayA.x} y2={rayA.y} stroke="#38BDF8" strokeWidth="3" />
                <line x1={vertexO.x} y1={vertexO.y} x2={rayB.x} y2={rayB.y} stroke="#8B5CF6" strokeWidth="3" />

                <text x={vertexO.x + 16} y={vertexO.y - 16} fill="#38BDF8" fontSize="14" fontWeight="600">
                  {angleDeg.toFixed(1)}°
                </text>

                {[
                  { id: 'vertexO', pt: vertexO, label: 'O' },
                  { id: 'rayA', pt: rayA, label: 'A' },
                  { id: 'rayB', pt: rayB, label: 'B' },
                ].map(({ id, pt, label }) => (
                  <g
                    key={id}
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      setDraggingId(id);
                    }}
                    className="cursor-grab active:cursor-grabbing"
                  >
                    <circle cx={pt.x} cy={pt.y} r={10} fill="#0B1120" stroke="#38BDF8" strokeWidth="2.5" />
                    <text x={pt.x + 12} y={pt.y - 8} fill="#E2E8F0" fontSize="12" fontWeight="600">
                      {label}
                    </text>
                  </g>
                ))}
              </g>
            )}

            {mode === 'parallel' && (
              <g>
                <line x1="40" y1="140" x2="600" y2="140" stroke="#3B82F6" strokeWidth="3" />
                <line x1="40" y1="270" x2="600" y2="270" stroke="#3B82F6" strokeWidth="3" />
                <text x="52" y="130" fill="#93C5FD" fontSize="12">Line l₁ (parallel)</text>
                <text x="52" y="260" fill="#93C5FD" fontSize="12">Line l₂ (parallel)</text>

                <line x1={transTop.x} y1={transTop.y} x2={transBot.x} y2={transBot.y} stroke="#38BDF8" strokeWidth="3" />

                {/* Intersection markers */}
                {(() => {
                  const t1 = (140 - transTop.y) / (transBot.y - transTop.y);
                  const ix1 = transTop.x + t1 * (transBot.x - transTop.x);
                  const t2 = (270 - transTop.y) / (transBot.y - transTop.y);
                  const ix2 = transTop.x + t2 * (transBot.x - transTop.x);
                  return (
                    <>
                      <circle cx={ix1} cy={140} r={5} fill="#F59E0B" />
                      <circle cx={ix2} cy={270} r={5} fill="#F59E0B" />
                      <text x={ix1 + 14} y={132} fill="#FBBF24" fontSize="12" fontWeight="600">
                        {transversalAngle.toFixed(1)}°
                      </text>
                      <text x={ix2 + 14} y={262} fill="#FBBF24" fontSize="12" fontWeight="600">
                        {transversalAngle.toFixed(1)}° (Corresponding)
                      </text>
                      <text x={ix2 - 74} y={290} fill="#A78BFA" fontSize="12" fontWeight="600">
                        {(180 - transversalAngle).toFixed(1)}°
                      </text>
                    </>
                  );
                })()}

                {[
                  { id: 'transTop', pt: transTop, label: 'Drag T₁' },
                  { id: 'transBot', pt: transBot, label: 'Drag T₂' },
                ].map(({ id, pt, label }) => (
                  <g
                    key={id}
                    onPointerDown={() => setDraggingId(id)}
                    className="cursor-grab"
                  >
                    <circle cx={pt.x} cy={pt.y} r={10} fill="#0B1120" stroke="#38BDF8" strokeWidth="2.5" />
                    <text x={pt.x + 14} y={pt.y + 4} fill="#E2E8F0" fontSize="12">
                      {label}
                    </text>
                  </g>
                ))}
              </g>
            )}

            {mode === 'polygons' && (
              <g>
                <polygon
                  points={polyPts.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="rgba(59, 130, 246, 0.16)"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                />
                {polyPts.map((pt, i) => {
                  const next = polyPts[(i + 1) % polyPts.length];
                  const midX = (pt.x + next.x) / 2;
                  const midY = (pt.y + next.y) / 2;
                  const len = (distance(pt, next) / PIXELS_PER_UNIT).toFixed(2);
                  return (
                    <g key={`edge-${i}`}>
                      <text x={midX} y={midY - 6} fill="#93C5FD" fontSize="11" textAnchor="middle">
                        {len} u
                      </text>
                    </g>
                  );
                })}
                {polyPts.map((pt, i) => (
                  <g
                    key={`poly-v-${i}`}
                    onPointerDown={() => setDraggingId(`poly-${i}`)}
                    className="cursor-grab"
                  >
                    <circle cx={pt.x} cy={pt.y} r={9} fill="#0B1120" stroke="#8B5CF6" strokeWidth="2.5" />
                    <text x={pt.x + 12} y={pt.y - 8} fill="#E2E8F0" fontSize="12" fontWeight="600">
                      P{i + 1}
                    </text>
                  </g>
                ))}
              </g>
            )}

            {mode === 'circle' && (
              <g>
                <circle
                  cx={circleCenter.x}
                  cy={circleCenter.y}
                  r={circleRadius * PIXELS_PER_UNIT}
                  fill="rgba(6, 182, 212, 0.14)"
                  stroke="#06B6D4"
                  strokeWidth="2.5"
                />
                <line
                  x1={circleCenter.x}
                  y1={circleCenter.y}
                  x2={circleEdge.x}
                  y2={circleEdge.y}
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                />
                <circle cx={circleCenter.x} cy={circleCenter.y} r={5} fill="#E2E8F0" />
                <text x={circleCenter.x - 20} y={circleCenter.y - 10} fill="#E2E8F0" fontSize="12">
                  Center
                </text>
                <text
                  x={(circleCenter.x + circleEdge.x) / 2}
                  y={(circleCenter.y + circleEdge.y) / 2 - 10}
                  fill="#38BDF8"
                  fontSize="12"
                  fontWeight="600"
                >
                  r = {circleRadius.toFixed(2)}
                </text>
                <g onPointerDown={() => setDraggingId('circleEdge')} className="cursor-grab">
                  <circle cx={circleEdge.x} cy={circleEdge.y} r={10} fill="#0B1120" stroke="#38BDF8" strokeWidth="2.5" />
                </g>
              </g>
            )}

            {mode === 'symmetry' && (
              <g>
                <line x1="320" y1="20" x2="320" y2="400" stroke="#F59E0B" strokeWidth="2" strokeDasharray="6 6" />
                <text x="328" y="36" fill="#FBBF24" fontSize="12">Line of Symmetry (x = 0)</text>

                <polygon
                  points={symPts.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="rgba(59,130,246,0.22)"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                />
                <polygon
                  points={symPts.map((p) => `${640 - p.x},${p.y}`).join(' ')}
                  fill="rgba(139,92,246,0.22)"
                  stroke="#A78BFA"
                  strokeWidth="2.5"
                />
                {symPts.map((p, i) => (
                  <g key={`sym-${i}`}>
                    <line
                      x1={p.x}
                      y1={p.y}
                      x2={640 - p.x}
                      y2={p.y}
                      stroke="rgba(148,163,184,0.3)"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={9}
                      fill="#0B1120"
                      stroke="#38BDF8"
                      strokeWidth="2.5"
                      className="cursor-grab"
                      onPointerDown={() => setDraggingId(`sym-${i}`)}
                    />
                    <circle cx={640 - p.x} cy={p.y} r={6} fill="#A78BFA" />
                  </g>
                ))}
              </g>
            )}
          </svg>
        </div>

        {/* Live Telemetry & Controls */}
        <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-cyan-400" />
              <h2 className="text-base font-semibold text-slate-100">Live Geometric Inspector</h2>
            </div>
          </div>

          {mode === 'angles' && (
            <div className="space-y-3 text-sm">
              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5">
                <div className="text-xs text-slate-400">Angle ∠AOB</div>
                <div className="text-2xl font-mono font-semibold text-cyan-300 tabular-nums mt-1">
                  {angleDeg.toFixed(1)}°
                </div>
                <div className="text-xs text-violet-300 mt-1">{angleClass}</div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setVertexO({ x: 240, y: 260 });
                    setRayA({ x: 440, y: 260 });
                    setRayB({ x: 240, y: 100 });
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-200 hover:bg-slate-800"
                >
                  Snap 90° Right Angle
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVertexO({ x: 320, y: 240 });
                    setRayA({ x: 500, y: 240 });
                    setRayB({ x: 140, y: 240 });
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-200 hover:bg-slate-800"
                >
                  Snap 180° Straight
                </button>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Notice that dragging A or B farther from O changes ray length, but the angle stays identical—an angle measures turn, not length!
              </p>
            </div>
          )}

          {mode === 'parallel' && (
            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-1">
                <div className="text-slate-400">Corresponding & Alternate Interior Angles</div>
                <div className="text-xl font-mono font-semibold text-amber-300 tabular-nums">
                  {transversalAngle.toFixed(1)}° & {(180 - transversalAngle).toFixed(1)}°
                </div>
              </div>
              <p>
                Because l₁ ∥ l₂, the transversal intersects both lines at the exact same tilt. Co-interior angles always add up to{' '}
                <span className="font-mono text-cyan-300">180.0°</span>.
              </p>
            </div>
          )}

          {mode === 'polygons' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3">
                  <div className="text-xs text-slate-400">Perimeter</div>
                  <div className="text-lg font-mono font-semibold text-cyan-300 tabular-nums">
                    {polyPerim.toFixed(2)} u
                  </div>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3">
                  <div className="text-xs text-slate-400">Area</div>
                  <div className="text-lg font-mono font-semibold text-violet-300 tabular-nums">
                    {polyArea.toFixed(2)} u²
                  </div>
                </div>
              </div>
              <div className="text-xs text-slate-400">
                Interior Angle Sum ({polyPts.length} sides):{' '}
                <span className="font-mono text-slate-100">
                  ({polyPts.length} − 2) × 180° = {(polyPts.length - 2) * 180}°
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(['square', 'rectangle', 'parallelogram', 'pentagon'] as const).map((shape) => (
                  <button
                    key={shape}
                    type="button"
                    onClick={() => loadPolygonPreset(shape)}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs text-slate-200 hover:bg-slate-800 capitalize"
                  >
                    {shape}
                  </button>
                ))}
              </div>
            </div>
          )}

          {mode === 'circle' && (
            <div className="space-y-3 text-xs">
              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-400">Radius (r)</span>
                  <span className="font-mono text-cyan-300 tabular-nums">{circleRadius.toFixed(2)} u</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Diameter (2r)</span>
                  <span className="font-mono text-slate-100 tabular-nums">{(2 * circleRadius).toFixed(2)} u</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Circumference (2πr)</span>
                  <span className="font-mono text-blue-300 tabular-nums">{(2 * Math.PI * circleRadius).toFixed(2)} u</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Area (πr²)</span>
                  <span className="font-mono text-violet-300 tabular-nums">{(Math.PI * circleRadius * circleRadius).toFixed(2)} u²</span>
                </div>
              </div>
              <p className="text-slate-400 leading-relaxed">
                Notice how doubling the radius doubles the circumference (2×) but quadruples the area (4×)!
              </p>
            </div>
          )}

          {mode === 'symmetry' && (
            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              <p>
                Drag any blue vertex on the left side of the mirror line. The violet reflected vertex stays at the exact same perpendicular distance on the opposite side, preserving shape congruence!
              </p>
              <button
                type="button"
                onClick={() =>
                  setSymPts([
                    { x: 160, y: 120 },
                    { x: 260, y: 160 },
                    { x: 210, y: 290 },
                  ])
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-slate-200 hover:bg-slate-800"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset Reflection
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
