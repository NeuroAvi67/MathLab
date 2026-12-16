import React, { useState } from 'react';
import { Box } from 'lucide-react';
import { MathTex } from '../components/MathTex';

type MensurationShape = 'rectangle' | 'square' | 'triangle' | 'circle' | 'cube' | 'cuboid' | 'cylinder';

export const MensurationLabPage: React.FC = () => {
  const [shape, setShape] = useState<MensurationShape>('rectangle');
  const [length, setLength] = useState(6);
  const [width, setWidth] = useState(4);
  const [height, setHeight] = useState(3);
  const [radius, setRadius] = useState(4);
  const [showCircleSectors, setShowCircleSectors] = useState(false);

  const metrics = (() => {
    switch (shape) {
      case 'square':
        return {
          primaryLabel: 'Area (s²)',
          primaryVal: `${length * length} cm²`,
          secondaryLabel: 'Perimeter (4s)',
          secondaryVal: `${4 * length} cm`,
          latex: `A = ${length}^2 = ${length * length}\\text{ cm}^2,\\quad P = 4 \\times ${length} = ${4 * length}\\text{ cm}`,
          why: `A square of side ${length} cm holds ${length} rows of ${length} unit squares (${length * length} total).`,
        };
      case 'rectangle':
        return {
          primaryLabel: 'Area (l × w)',
          primaryVal: `${length * width} cm²`,
          secondaryLabel: 'Perimeter 2(l + w)',
          secondaryVal: `${2 * (length + width)} cm`,
          latex: `A = ${length} \\times ${width} = ${length * width}\\text{ cm}^2,\\quad P = 2(${length}+${width}) = ${2 * (length + width)}\\text{ cm}`,
          why: `${width} rows each containing ${length} unit squares pack ${length * width} squares inside the boundary.`,
        };
      case 'triangle':
        return {
          primaryLabel: 'Area (½ × b × h)',
          primaryVal: `${(0.5 * length * width).toFixed(1)} cm²`,
          secondaryLabel: 'Enclosing Rectangle',
          secondaryVal: `${length * width} cm²`,
          latex: `A = \\frac{1}{2} \\times ${length} \\times ${width} = ${(0.5 * length * width).toFixed(1)}\\text{ cm}^2`,
          why: `A triangle of base ${length} and height ${width} covers exactly half of the ${length}×${width} dashed rectangle.`,
        };
      case 'circle': {
        const area = Math.PI * radius * radius;
        const circum = 2 * Math.PI * radius;
        return {
          primaryLabel: 'Area (πr²)',
          primaryVal: `${area.toFixed(2)} cm²`,
          secondaryLabel: 'Circumference (2πr)',
          secondaryVal: `${circum.toFixed(2)} cm`,
          latex: `A = \\pi \\times ${radius}^2 \\approx ${area.toFixed(2)}\\text{ cm}^2,\\quad C = 2\\pi(${radius}) \\approx ${circum.toFixed(2)}\\text{ cm}`,
          why: 'Slicing a circle into thin wedges and alternating them builds a rectangle of width πr (half circumference) and height r → Area = πr × r = πr².',
        };
      }
      case 'cube':
        return {
          primaryLabel: 'Volume (a³)',
          primaryVal: `${length ** 3} cm³`,
          secondaryLabel: 'Total Surface Area (6a²)',
          secondaryVal: `${6 * length * length} cm²`,
          latex: `V = ${length}^3 = ${length ** 3}\\text{ cm}^3,\\quad \\text{TSA} = 6(${length}^2) = ${6 * length * length}\\text{ cm}^2`,
          why: `Each layer holds ${length}×${length} = ${length * length} unit cubes, stacked ${length} layers high; 6 identical square faces form the surface.`,
        };
      case 'cuboid':
        return {
          primaryLabel: 'Volume (l × w × h)',
          primaryVal: `${length * width * height} cm³`,
          secondaryLabel: 'Surface Area 2(lw+wh+hl)',
          secondaryVal: `${2 * (length * width + width * height + height * length)} cm²`,
          latex: `V = ${length} \\times ${width} \\times ${height} = ${length * width * height}\\text{ cm}^3`,
          why: `Base layer contains ${length}×${width} = ${length * width} cubes, stacked ${height} layers tall.`,
        };
      case 'cylinder': {
        const vol = Math.PI * radius * radius * height;
        const tsa = 2 * Math.PI * radius * (radius + height);
        return {
          primaryLabel: 'Volume (πr²h)',
          primaryVal: `${vol.toFixed(2)} cm³`,
          secondaryLabel: 'Total Surface Area',
          secondaryVal: `${tsa.toFixed(2)} cm²`,
          latex: `V = \\pi(${radius})^2(${height}) \\approx ${vol.toFixed(2)}\\text{ cm}^3`,
          why: 'Circular discs of area πr² stack to height h, and the curved wall unrolls into a rectangle of width 2πr and height h.',
        };
      }
    }
  })();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Mensuration Laboratory</h1>
          <p className="text-sm text-slate-400 mt-1">
            Change shape dimensions dynamically and see why 2D area and 3D volume formulas work
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0D1424] border border-slate-800">
          {(
            [
              { id: 'rectangle', label: 'Rectangle' },
              { id: 'square', label: 'Square' },
              { id: 'triangle', label: 'Triangle' },
              { id: 'circle', label: 'Circle' },
              { id: 'cube', label: 'Cube' },
              { id: 'cuboid', label: 'Cuboid' },
              { id: 'cylinder', label: 'Cylinder' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setShape(item.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                shape === item.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Visual Stage */}
        <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-[#070B14] p-5 flex flex-col items-center justify-center min-h-[380px]">
          {(shape === 'rectangle' || shape === 'square') && (
            <div className="space-y-3 text-center">
              <div
                className="grid gap-1 p-2 rounded-lg border-2 border-cyan-400 bg-blue-950/30 mx-auto transition-all"
                style={{
                  gridTemplateColumns: `repeat(${length}, 32px)`,
                }}
              >
                {Array.from({ length: length * (shape === 'square' ? length : width) }).map((_, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-sm bg-blue-500/35 border border-blue-400/50 flex items-center justify-center text-[10px] font-mono text-cyan-200"
                  >
                    1
                  </div>
                ))}
              </div>
              <div className="text-xs font-mono text-slate-400">
                {length} columns × {shape === 'square' ? length : width} rows ={' '}
                <span className="text-cyan-300 font-semibold">
                  {length * (shape === 'square' ? length : width)} unit squares
                </span>
              </div>
            </div>
          )}

          {shape === 'triangle' && (
            <svg viewBox="0 0 420 280" className="w-full max-w-md h-auto">
              <rect
                x={60}
                y={40}
                width={length * 32}
                height={width * 32}
                fill="none"
                stroke="rgba(148,163,184,0.4)"
                strokeDasharray="6 4"
              />
              <polygon
                points={`60,${40 + width * 32} ${60 + length * 32},${40 + width * 32} ${
                  60 + (length * 32) / 2
                },40`}
                fill="rgba(6, 182, 212, 0.25)"
                stroke="#38BDF8"
                strokeWidth="2.5"
              />
              <line
                x1={60 + (length * 32) / 2}
                y1={40}
                x2={60 + (length * 32) / 2}
                y2={40 + width * 32}
                stroke="#F59E0B"
                strokeDasharray="4 4"
              />
              <text x={60 + (length * 32) / 2} y={56 + width * 32} fill="#93C5FD" fontSize="12" textAnchor="middle">
                base = {length} cm · height = {width} cm
              </text>
            </svg>
          )}

          {shape === 'circle' && (
            <div className="space-y-4 w-full flex flex-col items-center">
              {!showCircleSectors ? (
                <svg viewBox="0 0 360 260" className="w-full max-w-sm h-auto">
                  <circle
                    cx={180}
                    cy={130}
                    r={radius * 18}
                    fill="rgba(59,130,246,0.22)"
                    stroke="#38BDF8"
                    strokeWidth="2.5"
                  />
                  <line x1={180} y1={130} x2={180 + radius * 18} y2={130} stroke="#F59E0B" strokeWidth="2.5" />
                  <text x={180 + radius * 9} y={120} fill="#FBBF24" fontSize="12" textAnchor="middle">
                    r = {radius} cm
                  </text>
                </svg>
              ) : (
                <div className="p-4 rounded-lg border border-slate-800 bg-[#0D1424] text-center space-y-2 max-w-md">
                  <div className="text-xs font-medium text-cyan-300">
                    Unfolded Circle Sectors → Rectangle Approximation
                  </div>
                  <div className="flex items-center justify-center gap-0.5 py-4">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <div
                        key={i}
                        className={`w-4 h-16 ${
                          i % 2 === 0
                            ? 'bg-blue-500/70 [clip-path:polygon(50%_0%,0%_100%,100%_100%)]'
                            : 'bg-violet-500/70 [clip-path:polygon(0%_0%,100%_0%,50%_100%)]'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="text-xs font-mono text-slate-300">
                    Width ≈ ½(2πr) = πr · Height ≈ r → Area = πr × r = πr²
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={() => setShowCircleSectors((v) => !v)}
                className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs text-cyan-300 hover:bg-slate-800"
              >
                {showCircleSectors ? 'Show Standard Circle' : 'Show πr² Sector Rearrangement Proof'}
              </button>
            </div>
          )}

          {(shape === 'cube' || shape === 'cuboid') && (
            <svg viewBox="0 0 420 300" className="w-full max-w-md h-auto">
              {(() => {
                const lPx = (shape === 'cube' ? length : length) * 20;
                const wPx = (shape === 'cube' ? length : width) * 10;
                const hPx = (shape === 'cube' ? length : height) * 20;
                const x0 = 120;
                const y0 = 230;
                const dx = wPx;
                const dy = -wPx * 0.6;
                return (
                  <g>
                    {/* Front face */}
                    <polygon
                      points={`${x0},${y0} ${x0 + lPx},${y0} ${x0 + lPx},${y0 - hPx} ${x0},${y0 - hPx}`}
                      fill="rgba(59,130,246,0.28)"
                      stroke="#38BDF8"
                      strokeWidth="2"
                    />
                    {/* Top face */}
                    <polygon
                      points={`${x0},${y0 - hPx} ${x0 + lPx},${y0 - hPx} ${x0 + lPx + dx},${y0 - hPx + dy} ${x0 + dx},${y0 - hPx + dy}`}
                      fill="rgba(6,182,212,0.32)"
                      stroke="#38BDF8"
                      strokeWidth="2"
                    />
                    {/* Right face */}
                    <polygon
                      points={`${x0 + lPx},${y0} ${x0 + lPx + dx},${y0 + dy} ${x0 + lPx + dx},${y0 - hPx + dy} ${x0 + lPx},${y0 - hPx}`}
                      fill="rgba(139,92,246,0.28)"
                      stroke="#A78BFA"
                      strokeWidth="2"
                    />
                    <text x={x0 + lPx / 2} y={y0 + 18} fill="#93C5FD" fontSize="12" textAnchor="middle">
                      l = {length} cm
                    </text>
                    <text x={x0 - 10} y={y0 - hPx / 2} fill="#93C5FD" fontSize="12" textAnchor="end">
                      h = {shape === 'cube' ? length : height} cm
                    </text>
                  </g>
                );
              })()}
            </svg>
          )}

          {shape === 'cylinder' && (
            <svg viewBox="0 0 380 300" className="w-full max-w-sm h-auto">
              {(() => {
                const rx = radius * 18;
                const ry = 20;
                const hPx = height * 26;
                const cx = 190;
                const topY = 75;
                const botY = topY + hPx;
                return (
                  <g>
                    <path
                      d={`M ${cx - rx} ${topY} L ${cx - rx} ${botY} A ${rx} ${ry} 0 0 0 ${cx + rx} ${botY} L ${cx + rx} ${topY}`}
                      fill="rgba(59,130,246,0.22)"
                      stroke="#38BDF8"
                      strokeWidth="2"
                    />
                    <ellipse
                      cx={cx}
                      cy={topY}
                      rx={rx}
                      ry={ry}
                      fill="rgba(6,182,212,0.3)"
                      stroke="#38BDF8"
                      strokeWidth="2"
                    />
                    <line x1={cx} y1={topY} x2={cx + rx} y2={topY} stroke="#F59E0B" strokeWidth="2" />
                    <text x={cx + rx / 2} y={topY - 8} fill="#FBBF24" fontSize="12" textAnchor="middle">
                      r = {radius}
                    </text>
                    <text x={cx + rx + 14} y={(topY + botY) / 2} fill="#93C5FD" fontSize="12">
                      h = {height}
                    </text>
                  </g>
                );
              })()}
            </svg>
          )}
        </div>

        {/* Sliders & Live Calculation */}
        <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-5">
          <div className="flex items-center gap-2">
            <Box className="w-4 h-4 text-cyan-400" />
            <h2 className="text-base font-semibold text-slate-100">Dimension Controls</h2>
          </div>

          <div className="space-y-3 text-xs">
            {(shape === 'square' || shape === 'rectangle' || shape === 'triangle' || shape === 'cube' || shape === 'cuboid') && (
              <label className="block space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>{shape === 'triangle' ? 'Base (b)' : shape === 'square' || shape === 'cube' ? 'Side (a)' : 'Length (l)'}</span>
                  <span className="font-mono text-cyan-300">{length} cm</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={9}
                  value={length}
                  onChange={(e) => setLength(Number(e.target.value))}
                  className="w-full lab-slider"
                />
              </label>
            )}

            {(shape === 'rectangle' || shape === 'triangle' || shape === 'cuboid') && (
              <label className="block space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>{shape === 'triangle' ? 'Height (h)' : 'Width (w)'}</span>
                  <span className="font-mono text-cyan-300">{width} cm</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={7}
                  value={width}
                  onChange={(e) => setWidth(Number(e.target.value))}
                  className="w-full lab-slider"
                />
              </label>
            )}

            {(shape === 'cuboid' || shape === 'cylinder') && (
              <label className="block space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Height (h)</span>
                  <span className="font-mono text-cyan-300">{height} cm</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={6}
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="w-full lab-slider"
                />
              </label>
            )}

            {(shape === 'circle' || shape === 'cylinder') && (
              <label className="block space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>Radius (r)</span>
                  <span className="font-mono text-cyan-300">{radius} cm</span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={6}
                  value={radius}
                  onChange={(e) => setRadius(Number(e.target.value))}
                  className="w-full lab-slider"
                />
              </label>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3">
              <div className="text-[11px] text-slate-400">{metrics.primaryLabel}</div>
              <div className="text-lg font-mono font-semibold text-cyan-300 tabular-nums mt-0.5">
                {metrics.primaryVal}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3">
              <div className="text-[11px] text-slate-400">{metrics.secondaryLabel}</div>
              <div className="text-lg font-mono font-semibold text-violet-300 tabular-nums mt-0.5">
                {metrics.secondaryVal}
              </div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3 text-xs overflow-x-auto">
            <MathTex latex={metrics.latex} />
          </div>

          <div className="rounded-lg border border-blue-500/20 bg-blue-950/20 p-3.5 text-xs text-slate-300 leading-relaxed">
            <strong className="text-cyan-300 block mb-1">Why this formula works:</strong>
            {metrics.why}
          </div>
        </div>
      </div>
    </div>
  );
};
