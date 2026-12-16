import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { LineChart as LineChartIcon, BarChart3, Dices, Plus, Trash2 } from 'lucide-react';
import { evaluateMathExpression } from '../math/expressionEval';

interface DataEntry {
  label: string;
  value: number;
}

const CHART_COLORS = ['#3B82F6', '#06B6D4', '#8B5CF6', '#10B981', '#F59E0B', '#EC4899'];

export const GraphingLabPage: React.FC = () => {
  const [labTab, setLabTab] = useState<'functions' | 'data' | 'probability'>('functions');

  // --- Tab 1: Function & Linear Slope Plotter ---
  const [expr1, setExpr1] = useState('2*x + 1');
  const [expr2, setExpr2] = useState('-x + 4');
  const [showSecond, setShowSecond] = useState(true);
  const [probeX, setProbeX] = useState(1);

  const svgWidth = 600;
  const svgHeight = 400;
  const xMin = -8;
  const xMax = 8;
  const yMin = -6;
  const yMax = 6;

  const toScreenX = (x: number) => ((x - xMin) / (xMax - xMin)) * svgWidth;
  const toScreenY = (y: number) => svgHeight - ((y - yMin) / (yMax - yMin)) * svgHeight;

  const buildPolyline = (expr: string): string => {
    const pts: string[] = [];
    for (let px = 0; px <= svgWidth; px += 4) {
      const x = xMin + (px / svgWidth) * (xMax - xMin);
      const y = evaluateMathExpression(expr, { x });
      if (y !== null && y >= yMin - 2 && y <= yMax + 2) {
        pts.push(`${px.toFixed(1)},${toScreenY(y).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  };

  const line1Pts = useMemo(() => buildPolyline(expr1), [expr1]);
  const line2Pts = useMemo(() => (showSecond ? buildPolyline(expr2) : ''), [expr2, showSecond]);
  const probeY1 = useMemo(() => evaluateMathExpression(expr1, { x: probeX }), [expr1, probeX]);
  const probeY2 = useMemo(
    () => (showSecond ? evaluateMathExpression(expr2, { x: probeX }) : null),
    [expr2, showSecond, probeX]
  );

  // --- Tab 2: Data Handling Studio ---
  const [chartType, setChartType] = useState<'bar' | 'line' | 'pie' | 'pictograph'>('bar');
  const [dataset, setDataset] = useState<DataEntry[]>([
    { label: 'Mon', value: 12 },
    { label: 'Tue', value: 18 },
    { label: 'Wed', value: 14 },
    { label: 'Thu', value: 20 },
    { label: 'Fri', value: 16 },
  ]);

  const stats = useMemo(() => {
    if (dataset.length === 0) return { mean: 0, median: 0, mode: '—', total: 0 };
    const vals = dataset.map((d) => d.value);
    const total = vals.reduce((a, b) => a + b, 0);
    const mean = total / vals.length;
    const sorted = [...vals].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const median =
      sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;

    const counts: Record<number, number> = {};
    let maxFreq = 0;
    for (const v of vals) {
      counts[v] = (counts[v] ?? 0) + 1;
      if (counts[v] > maxFreq) maxFreq = counts[v];
    }
    const modes = Object.entries(counts)
      .filter(([, c]) => c === maxFreq && maxFreq > 1)
      .map(([v]) => v);
    const mode = modes.length > 0 ? modes.join(', ') : 'No repeated value';

    return { mean, median, mode, total };
  }, [dataset]);

  // --- Tab 3: Probability Simulator ---
  const [blueMarbles, setBlueMarbles] = useState(3);
  const [violetMarbles, setVioletMarbles] = useState(2);
  const [amberMarbles, setAmberMarbles] = useState(1);
  const [trials, setTrials] = useState<{ blue: number; violet: number; amber: number }>({
    blue: 0,
    violet: 0,
    amber: 0,
  });

  const totalMarbles = blueMarbles + violetMarbles + amberMarbles;
  const totalTrials = trials.blue + trials.violet + trials.amber;

  const runTrials = (count: number) => {
    if (totalMarbles <= 0) return;
    setTrials((prev) => {
      let b = prev.blue;
      let v = prev.violet;
      let a = prev.amber;
      for (let i = 0; i < count; i++) {
        const r = Math.random() * totalMarbles;
        if (r < blueMarbles) b++;
        else if (r < blueMarbles + violetMarbles) v++;
        else a++;
      }
      return { blue: b, violet: v, amber: a };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Graphing & Data Handling Lab</h1>
          <p className="text-sm text-slate-400 mt-1">
            Plot equations on the coordinate plane, edit live datasets, and test experimental vs theoretical probability
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0D1424] border border-slate-800">
          {(
            [
              { id: 'functions', label: 'Coordinate Grapher', icon: LineChartIcon },
              { id: 'data', label: 'Charts & Mean/Median', icon: BarChart3 },
              { id: 'probability', label: 'Probability Lab', icon: Dices },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setLabTab(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                labTab === id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {labTab === 'functions' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-[#070B14] p-4">
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto rounded-lg bg-[#070B14]">
              {/* Grid lines */}
              {Array.from({ length: xMax - xMin + 1 }).map((_, idx) => {
                const xv = xMin + idx;
                const sx = toScreenX(xv);
                return (
                  <g key={`gx-${xv}`}>
                    <line
                      x1={sx}
                      y1={0}
                      x2={sx}
                      y2={svgHeight}
                      stroke={xv === 0 ? 'rgba(226,232,240,0.45)' : 'rgba(148,163,184,0.12)'}
                      strokeWidth={xv === 0 ? 1.5 : 1}
                    />
                    {xv !== 0 && xv % 2 === 0 && (
                      <text x={sx} y={toScreenY(0) + 14} fill="#64748B" fontSize="10" textAnchor="middle">
                        {xv}
                      </text>
                    )}
                  </g>
                );
              })}
              {Array.from({ length: yMax - yMin + 1 }).map((_, idx) => {
                const yv = yMin + idx;
                const sy = toScreenY(yv);
                return (
                  <g key={`gy-${yv}`}>
                    <line
                      x1={0}
                      y1={sy}
                      x2={svgWidth}
                      y2={sy}
                      stroke={yv === 0 ? 'rgba(226,232,240,0.45)' : 'rgba(148,163,184,0.12)'}
                      strokeWidth={yv === 0 ? 1.5 : 1}
                    />
                    {yv !== 0 && yv % 2 === 0 && (
                      <text x={toScreenX(0) - 10} y={sy + 3} fill="#64748B" fontSize="10" textAnchor="end">
                        {yv}
                      </text>
                    )}
                  </g>
                );
              })}

              {line1Pts && (
                <polyline fill="none" stroke="#38BDF8" strokeWidth="2.5" points={line1Pts} />
              )}
              {showSecond && line2Pts && (
                <polyline fill="none" stroke="#A78BFA" strokeWidth="2.5" points={line2Pts} />
              )}

              {/* Probe marker */}
              <line
                x1={toScreenX(probeX)}
                y1={0}
                x2={toScreenX(probeX)}
                y2={svgHeight}
                stroke="rgba(245,158,11,0.35)"
                strokeDasharray="4 4"
              />
              {probeY1 !== null && probeY1 >= yMin && probeY1 <= yMax && (
                <circle cx={toScreenX(probeX)} cy={toScreenY(probeY1)} r={5.5} fill="#38BDF8" stroke="#070B14" strokeWidth="2" />
              )}
              {showSecond && probeY2 !== null && probeY2 >= yMin && probeY2 <= yMax && (
                <circle cx={toScreenX(probeX)} cy={toScreenY(probeY2)} r={5.5} fill="#A78BFA" stroke="#070B14" strokeWidth="2" />
              )}
            </svg>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-100">Equations & Coordinate Probe</h2>

            <label className="block space-y-1">
              <span className="text-xs text-cyan-300">Function f(x)</span>
              <input
                type="text"
                value={expr1}
                onChange={(e) => setExpr1(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#070B14] border border-slate-700 font-mono text-sm text-slate-100 focus:outline-none focus:border-cyan-400"
              />
            </label>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs text-violet-300">Compare g(x)</span>
                <button
                  type="button"
                  onClick={() => setShowSecond((v) => !v)}
                  className="text-xs text-slate-400 hover:text-slate-100"
                >
                  {showSecond ? 'Hide g(x)' : 'Show g(x)'}
                </button>
              </div>
              {showSecond && (
                <input
                  type="text"
                  value={expr2}
                  onChange={(e) => setExpr2(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#070B14] border border-slate-700 font-mono text-sm text-slate-100 focus:outline-none focus:border-violet-400"
                />
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Linear (2x+1)', f: '2*x + 1' },
                { label: 'Parabola (x²/2 - 3)', f: '0.5*x^2 - 3' },
                { label: 'Abs (|x| - 2)', f: 'abs(x) - 2' },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setExpr1(p.f)}
                  className="px-2.5 py-1 rounded border border-slate-700 bg-slate-900 text-xs text-slate-300 hover:text-white"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-2">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Inspect x-coordinate</span>
                <span className="font-mono text-amber-300 tabular-nums">x = {probeX}</span>
              </div>
              <input
                type="range"
                min={-6}
                max={6}
                step={0.5}
                value={probeX}
                onChange={(e) => setProbeX(Number(e.target.value))}
                className="w-full lab-slider"
              />
              <div className="text-xs font-mono text-cyan-300 tabular-nums">
                f({probeX}) = {probeY1 !== null ? probeY1.toFixed(2) : 'undefined'}
              </div>
              {showSecond && (
                <div className="text-xs font-mono text-violet-300 tabular-nums">
                  g({probeX}) = {probeY2 !== null ? probeY2.toFixed(2) : 'undefined'}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {labTab === 'data' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-slate-100">Live Dataset Visualizer</h2>
              <div className="flex gap-1 p-1 rounded-lg bg-[#070B14] border border-slate-800">
                {(['bar', 'line', 'pie', 'pictograph'] as const).map((ct) => (
                  <button
                    key={ct}
                    type="button"
                    onClick={() => setChartType(ct)}
                    className={`px-2.5 py-1 rounded text-xs font-medium capitalize ${
                      chartType === ct ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {ct}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-[320px] rounded-xl border border-slate-800 bg-[#070B14] p-4">
              {chartType === 'bar' && (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dataset}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="label" stroke="#94A3B8" fontSize={12} />
                    <YAxis stroke="#94A3B8" fontSize={12} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0D1424', borderColor: '#334155', fontSize: 12 }}
                    />
                    <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
              {chartType === 'line' && (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dataset}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                    <XAxis dataKey="label" stroke="#94A3B8" fontSize={12} />
                    <YAxis stroke="#94A3B8" fontSize={12} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0D1424', borderColor: '#334155', fontSize: 12 }}
                    />
                    <Line type="monotone" dataKey="value" stroke="#06B6D4" strokeWidth={2.5} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
              {chartType === 'pie' && (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={dataset}
                      dataKey="value"
                      nameKey="label"
                      cx="50%"
                      cy="50%"
                      outerRadius={105}
                      label
                    >
                      {dataset.map((_, idx) => (
                        <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: '#0D1424', borderColor: '#334155', fontSize: 12 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
              {chartType === 'pictograph' && (
                <div className="space-y-3 overflow-y-auto h-full pr-2">
                  <div className="text-xs text-slate-400">Scale: 1 square block = 2 units</div>
                  {dataset.map((row, idx) => {
                    const blocks = Math.floor(row.value / 2);
                    const hasHalf = row.value % 2 === 1;
                    return (
                      <div key={idx} className="flex items-center gap-3">
                        <span className="w-16 text-xs font-medium text-slate-300 truncate">{row.label}</span>
                        <div className="flex flex-wrap gap-1">
                          {Array.from({ length: blocks }).map((_, b) => (
                            <span key={b} className="w-5 h-5 rounded-sm bg-cyan-500/80 border border-cyan-300" />
                          ))}
                          {hasHalf && (
                            <span className="w-2.5 h-5 rounded-l-sm bg-cyan-500/80 border border-cyan-300" />
                          )}
                        </div>
                        <span className="font-mono text-xs text-slate-400 ml-auto">{row.value}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-100">Edit Table & Central Tendency</h2>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-2.5">
                <div className="text-[11px] text-slate-400">Mean</div>
                <div className="font-mono text-sm font-semibold text-cyan-300 tabular-nums">
                  {stats.mean.toFixed(1)}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-2.5">
                <div className="text-[11px] text-slate-400">Median</div>
                <div className="font-mono text-sm font-semibold text-violet-300 tabular-nums">
                  {stats.median}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-2.5">
                <div className="text-[11px] text-slate-400">Mode</div>
                <div className="font-mono text-xs font-semibold text-blue-300 truncate pt-0.5">
                  {stats.mode}
                </div>
              </div>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {dataset.map((row, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={row.label}
                    aria-label={`Label ${idx + 1}`}
                    onChange={(e) =>
                      setDataset((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item))
                      )
                    }
                    className="w-24 px-2 py-1.5 rounded bg-[#070B14] border border-slate-700 text-xs text-slate-100"
                  />
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={row.value}
                    aria-label={`Value for ${row.label}`}
                    onChange={(e) =>
                      setDataset((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, value: Math.max(0, Number(e.target.value)) } : item
                        )
                      )
                    }
                    className="flex-1 px-2 py-1.5 rounded bg-[#070B14] border border-slate-700 font-mono text-xs text-cyan-200"
                  />
                  {dataset.length > 2 && (
                    <button
                      type="button"
                      aria-label={`Delete ${row.label}`}
                      onClick={() => setDataset((prev) => prev.filter((_, i) => i !== idx))}
                      className="p-1.5 text-slate-400 hover:text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() =>
                setDataset((prev) => [...prev, { label: `Item ${prev.length + 1}`, value: 10 }])
              }
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-slate-200"
            >
              <Plus className="w-3.5 h-3.5" /> Add Data Row
            </button>
          </div>
        </div>
      )}

      {labTab === 'probability' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-100">Marble Jar Experiment</h2>
            <p className="text-xs text-slate-400">
              Adjust how many marbles of each color sit in the jar, then run trials to watch experimental frequency approach theoretical probability.
            </p>
            <div className="space-y-3 text-xs">
              <label className="block space-y-1">
                <div className="flex justify-between text-blue-300">
                  <span>Blue Marbles</span>
                  <span className="font-mono">{blueMarbles}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={blueMarbles}
                  onChange={(e) => setBlueMarbles(Number(e.target.value))}
                  className="w-full lab-slider"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between text-violet-300">
                  <span>Violet Marbles</span>
                  <span className="font-mono">{violetMarbles}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={violetMarbles}
                  onChange={(e) => setVioletMarbles(Number(e.target.value))}
                  className="w-full lab-slider"
                />
              </label>
              <label className="block space-y-1">
                <div className="flex justify-between text-amber-300">
                  <span>Amber Marbles</span>
                  <span className="font-mono">{amberMarbles}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={amberMarbles}
                  onChange={(e) => setAmberMarbles(Number(e.target.value))}
                  className="w-full lab-slider"
                />
              </label>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={() => runTrials(1)}
                className="px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white"
              >
                Draw 1 Marble
              </button>
              <button
                type="button"
                onClick={() => runTrials(25)}
                className="px-3 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium text-white"
              >
                Simulate 25 Draws
              </button>
              <button
                type="button"
                onClick={() => runTrials(200)}
                className="px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-medium text-white"
              >
                Simulate 200 Draws
              </button>
              <button
                type="button"
                onClick={() => setTrials({ blue: 0, violet: 0, amber: 0 })}
                className="px-3 py-2 rounded-lg border border-slate-700 text-xs text-slate-300 hover:text-white"
              >
                Reset Counts
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-100">
              Theoretical vs Experimental ({totalTrials} draws)
            </h2>
            {(
              [
                { name: 'Blue', count: blueMarbles, hits: trials.blue, bar: 'bg-blue-500' },
                { name: 'Violet', count: violetMarbles, hits: trials.violet, bar: 'bg-violet-500' },
                { name: 'Amber', count: amberMarbles, hits: trials.amber, bar: 'bg-amber-500' },
              ] as const
            ).map((row) => {
              const theo = totalMarbles > 0 ? (row.count / totalMarbles) * 100 : 0;
              const exp = totalTrials > 0 ? (row.hits / totalTrials) * 100 : 0;
              return (
                <div key={row.name} className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-200">{row.name}</span>
                    <span className="font-mono text-slate-400 tabular-nums">
                      Theory: {row.count}/{totalMarbles} ({theo.toFixed(1)}%) · Exp: {row.hits}/{totalTrials} ({exp.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className={`h-full ${row.bar} transition-all`} style={{ width: `${exp}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
