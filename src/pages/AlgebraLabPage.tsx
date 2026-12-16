import React, { useMemo, useState } from 'react';
import { Scale, Grid, RotateCcw, Plus, Minus, ArrowRight, Sparkles } from 'lucide-react';
import { MathTex } from '../components/MathTex';
import { evaluateMathExpression } from '../math/expressionEval';

interface TileItem {
  id: string;
  kind: 'x' | 'neg-x' | 'one' | 'neg-one';
}

interface BalancePreset {
  id: string;
  label: string;
  xCoeffLeft: number;
  constLeft: number;
  xCoeffRight: number;
  constRight: number;
  hasBracket?: boolean;
  bracketFactor?: number;
  bracketInnerConst?: number;
}

const BALANCE_PRESETS: BalancePreset[] = [
  {
    id: 'eq1',
    label: '2x + 4 = 12',
    xCoeffLeft: 2,
    constLeft: 4,
    xCoeffRight: 0,
    constRight: 12,
  },
  {
    id: 'eq2',
    label: '2(x + 3) = 14',
    xCoeffLeft: 2,
    constLeft: 6,
    xCoeffRight: 0,
    constRight: 14,
    hasBracket: true,
    bracketFactor: 2,
    bracketInnerConst: 3,
  },
  {
    id: 'eq3',
    label: '3x + 2 = x + 10',
    xCoeffLeft: 3,
    constLeft: 2,
    xCoeffRight: 1,
    constRight: 10,
  },
  {
    id: 'eq4',
    label: '4x − 4 = 12',
    xCoeffLeft: 4,
    constLeft: -4,
    xCoeffRight: 0,
    constRight: 12,
  },
];

export const AlgebraLabPage: React.FC = () => {
  const [tab, setTab] = useState<'tiles' | 'balance' | 'distributive' | 'substitution'>('tiles');

  // --- Tab 1: Algebra Tiles & Like-Term Combiner ---
  const [tiles, setTiles] = useState<TileItem[]>([
    { id: 't1', kind: 'x' },
    { id: 't2', kind: 'x' },
    { id: 't3', kind: 'x' },
    { id: 't4', kind: 'x' },
    { id: 't5', kind: 'x' },
    { id: 't6', kind: 'one' },
    { id: 't7', kind: 'one' },
    { id: 't8', kind: 'one' },
    { id: 't9', kind: 'one' },
  ]);
  const [xValue, setXValue] = useState(3);
  const [groupedMode, setGroupedMode] = useState(false);

  const loadTilePreset = (preset: '2x+3x+4' | '3x+2-x+1' | '4x-2x+3') => {
    setGroupedMode(false);
    const make = (kind: TileItem['kind'], count: number, prefix: string): TileItem[] =>
      Array.from({ length: count }).map((_, i) => ({ id: `${prefix}-${i}-${Date.now()}`, kind }));

    if (preset === '2x+3x+4') {
      setTiles([...make('x', 2, 'a'), ...make('one', 4, 'b'), ...make('x', 3, 'c')]);
    } else if (preset === '3x+2-x+1') {
      setTiles([
        ...make('x', 3, 'a'),
        ...make('one', 2, 'b'),
        ...make('neg-x', 1, 'c'),
        ...make('one', 1, 'd'),
      ]);
    } else {
      setTiles([
        ...make('x', 4, 'a'),
        ...make('neg-x', 2, 'b'),
        ...make('one', 3, 'c'),
      ]);
    }
  };

  const addTile = (kind: TileItem['kind']) => {
    setTiles((prev) => [...prev, { id: `tile-${Date.now()}-${Math.random()}`, kind }]);
  };

  const removeTile = (id: string) => {
    setTiles((prev) => prev.filter((t) => t.id !== id));
  };

  const tileSummary = useMemo(() => {
    const posX = tiles.filter((t) => t.kind === 'x').length;
    const negX = tiles.filter((t) => t.kind === 'neg-x').length;
    const posOne = tiles.filter((t) => t.kind === 'one').length;
    const negOne = tiles.filter((t) => t.kind === 'neg-one').length;

    const netX = posX - negX;
    const netOne = posOne - negOne;

    const xStr = netX === 0 ? '' : netX === 1 ? 'x' : netX === -1 ? '-x' : `${netX}x`;
    const cStr =
      netOne === 0
        ? ''
        : xStr
        ? netOne > 0
          ? ` + ${netOne}`
          : ` - ${Math.abs(netOne)}`
        : String(netOne);

    const simplified = xStr || cStr ? `${xStr}${cStr}` : '0';
    const numericTotal = netX * xValue + netOne;

    return { posX, negX, posOne, negOne, netX, netOne, simplified, numericTotal };
  }, [tiles, xValue]);

  const sortedTiles = useMemo(() => {
    if (!groupedMode) return tiles;
    const order = { x: 0, 'neg-x': 1, one: 2, 'neg-one': 3 };
    return [...tiles].sort((a, b) => order[a.kind] - order[b.kind]);
  }, [tiles, groupedMode]);

  // --- Tab 2: Balance Scale Equation Solver ---
  const [presetIdx, setPresetIdx] = useState(1); // default 2(x+3)=14
  const [eqState, setEqState] = useState({
    xL: 2,
    cL: 6,
    xR: 0,
    cR: 14,
    expanded: false,
    history: ['2(x + 3) = 14'],
  });

  const selectBalancePreset = (idx: number) => {
    const p = BALANCE_PRESETS[idx];
    setPresetIdx(idx);
    setEqState({
      xL: p.xCoeffLeft,
      cL: p.constLeft,
      xR: p.xCoeffRight,
      cR: p.constRight,
      expanded: !p.hasBracket,
      history: [p.label],
    });
  };

  const formatSide = (xC: number, cV: number) => {
    const parts: string[] = [];
    if (xC !== 0) parts.push(xC === 1 ? 'x' : xC === -1 ? '-x' : `${xC}x`);
    if (cV !== 0) {
      if (parts.length === 0) parts.push(String(cV));
      else parts.push(cV > 0 ? `+ ${cV}` : `- ${Math.abs(cV)}`);
    }
    return parts.length === 0 ? '0' : parts.join(' ');
  };

  const applyBalanceOp = (op: 'expand' | 'sub-const' | 'add-const' | 'sub-x' | 'div-x') => {
    setEqState((prev) => {
      if (op === 'expand' && !prev.expanded) {
        const line = `${formatSide(prev.xL, prev.cL)} = ${formatSide(prev.xR, prev.cR)}`;
        return { ...prev, expanded: true, history: [...prev.history, `${line}  (Distributed factor across bracket)`] };
      }
      let { xL, cL, xR, cR } = prev;
      let note = '';
      if (op === 'sub-const' && cL > 0) {
        const amt = cL;
        cL -= amt;
        cR -= amt;
        note = `Subtract ${amt} from both sides`;
      } else if (op === 'add-const' && cL < 0) {
        const amt = Math.abs(cL);
        cL += amt;
        cR += amt;
        note = `Add ${amt} to both sides`;
      } else if (op === 'sub-x' && xR > 0) {
        const amt = xR;
        xL -= amt;
        xR -= amt;
        note = `Subtract ${amt === 1 ? 'x' : `${amt}x`} from both sides`;
      } else if (op === 'div-x' && xL > 1 && cL === 0 && xR === 0) {
        const divisor = xL;
        xL = 1;
        cR = cR / divisor;
        note = `Divide both sides by ${divisor}`;
      } else {
        return prev;
      }
      const line = `${formatSide(xL, cL)} = ${formatSide(xR, cR)}  (${note})`;
      return {
        ...prev,
        xL,
        cL,
        xR,
        cR,
        history: [...prev.history, line],
      };
    });
  };

  // --- Tab 3: Distributive Area Model ---
  const [distK, setDistK] = useState(2);
  const [distA, setDistA] = useState(1);
  const [distB, setDistB] = useState(3);

  // --- Tab 4: Substitution & Sequence ---
  const [subExpr, setSubExpr] = useState('2x + 3');

  const isSolved = eqState.expanded && eqState.xL === 1 && eqState.cL === 0 && eqState.xR === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Algebra Laboratory</h1>
          <p className="text-sm text-slate-400 mt-1">
            Combine algebra tiles, visualize distribution, and balance equations step by step
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0D1424] border border-slate-800">
          {(
            [
              { id: 'tiles', label: 'Algebra Tiles' },
              { id: 'balance', label: 'Balance Scale' },
              { id: 'distributive', label: 'Distributive Area' },
              { id: 'substitution', label: 'Substitution & Patterns' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {tab === 'tiles' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-100">
                  Interactive Algebra Tile Workspace
                </h2>
                <p className="text-xs text-slate-400">
                  Click any tile to remove it, or group like terms to see why unlike terms cannot merge
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setGroupedMode((g) => !g)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    groupedMode
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {groupedMode ? 'Grouped by Like Terms' : 'Combine Like Terms'}
                </button>
                <button
                  type="button"
                  onClick={() => loadTilePreset('2x+3x+4')}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
                >
                  Reset 2x + 3x + 4
                </button>
              </div>
            </div>

            {/* Tile Controls */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => addTile('x')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600/20 border border-blue-500/40 text-blue-200 text-xs font-medium hover:bg-blue-600/30"
              >
                <Plus className="w-3.5 h-3.5" /> Add +x
              </button>
              <button
                type="button"
                onClick={() => addTile('neg-x')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600/20 border border-rose-500/40 text-rose-200 text-xs font-medium hover:bg-rose-600/30"
              >
                <Minus className="w-3.5 h-3.5" /> Add −x
              </button>
              <button
                type="button"
                onClick={() => addTile('one')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-violet-600/20 border border-violet-500/40 text-violet-200 text-xs font-medium hover:bg-violet-600/30"
              >
                <Plus className="w-3.5 h-3.5" /> Add +1
              </button>
              <button
                type="button"
                onClick={() => addTile('neg-one')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-600/20 border border-amber-500/40 text-amber-200 text-xs font-medium hover:bg-amber-600/30"
              >
                <Minus className="w-3.5 h-3.5" /> Add −1
              </button>
              <button
                type="button"
                onClick={() => loadTilePreset('3x+2-x+1')}
                className="px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:text-white ml-auto"
              >
                Try 3x + 2 − x + 1
              </button>
            </div>

            {/* Tile Canvas */}
            <div className="min-h-[240px] rounded-xl border border-slate-800 bg-[#070B14] lab-grid-bg p-5 flex flex-wrap content-start gap-3">
              {sortedTiles.length === 0 ? (
                <div className="w-full h-40 flex items-center justify-center text-sm text-slate-500">
                  Workspace empty — add +x or +1 tiles above to model an expression.
                </div>
              ) : (
                sortedTiles.map((tile) => {
                  if (tile.kind === 'x' || tile.kind === 'neg-x') {
                    const isNeg = tile.kind === 'neg-x';
                    return (
                      <button
                        key={tile.id}
                        type="button"
                        onClick={() => removeTile(tile.id)}
                        title="Click to remove tile"
                        style={{ width: `${Math.max(54, xValue * 20)}px` }}
                        className={`h-11 rounded-md border flex items-center justify-center font-mono text-xs font-semibold transition-all ${
                          isNeg
                            ? 'bg-rose-500/20 border-rose-400/70 text-rose-200 hover:bg-rose-500/30'
                            : 'bg-blue-500/25 border-blue-400/70 text-cyan-200 hover:bg-blue-500/35'
                        }`}
                      >
                        {isNeg ? '−x' : '+x'}
                      </button>
                    );
                  }
                  const isNegOne = tile.kind === 'neg-one';
                  return (
                    <button
                      key={tile.id}
                      type="button"
                      onClick={() => removeTile(tile.id)}
                      title="Click to remove unit tile"
                      className={`w-11 h-11 rounded-md border flex items-center justify-center font-mono text-xs font-semibold transition-all ${
                        isNegOne
                          ? 'bg-amber-500/20 border-amber-400/70 text-amber-200 hover:bg-amber-500/30'
                          : 'bg-violet-500/25 border-violet-400/70 text-violet-200 hover:bg-violet-500/35'
                      }`}
                    >
                      {isNegOne ? '−1' : '+1'}
                    </button>
                  );
                })
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-slate-400">
                <span>Adjust Variable Value (x)</span>
                <span className="font-mono text-cyan-300 tabular-nums">x = {xValue}</span>
              </div>
              <input
                type="range"
                min={1}
                max={8}
                value={xValue}
                onChange={(e) => setXValue(Number(e.target.value))}
                className="w-full lab-slider"
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-4">
            <h3 className="text-base font-semibold text-slate-100">Live Algebraic Readout</h3>
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-4 space-y-2">
              <div className="text-xs text-slate-400">Simplified Expression</div>
              <div className="text-2xl font-mono font-semibold text-cyan-300 tabular-nums">
                {tileSummary.simplified}
              </div>
              <div className="text-xs text-slate-400 pt-2 border-t border-slate-800/80">
                When <span className="font-mono text-slate-200">x = {xValue}</span>, Total Value ={' '}
                <span className="font-mono text-emerald-300 font-semibold tabular-nums">
                  {tileSummary.numericTotal}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex justify-between py-1.5 border-b border-slate-800/70">
                <span>Net x-bars (+x minus −x)</span>
                <span className="font-mono text-blue-300 tabular-nums">
                  {tileSummary.posX} − {tileSummary.negX} = {tileSummary.netX}x
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-slate-800/70">
                <span>Net unit tiles (+1 minus −1)</span>
                <span className="font-mono text-violet-300 tabular-nums">
                  {tileSummary.posOne} − {tileSummary.negOne} = {tileSummary.netOne}
                </span>
              </div>
            </div>

            <div className="rounded-lg border border-blue-500/20 bg-blue-950/20 p-3.5 text-xs text-slate-300 leading-relaxed">
              <strong className="text-cyan-300 block mb-1">Why {tileSummary.simplified} does not collapse further:</strong>
              Notice how changing the slider resizes every <span className="font-mono">x</span>-bar while the <span className="font-mono">1</span>-squares never change size. Different geometric dimensions cannot merge into one term.
            </div>
          </div>
        </div>
      )}

      {tab === 'balance' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-cyan-400" />
                <h2 className="text-base font-semibold text-slate-100">
                  Equation Balance Scale
                </h2>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {BALANCE_PRESETS.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => selectBalancePreset(idx)}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono border transition-colors ${
                      presetIdx === idx
                        ? 'bg-blue-600 border-blue-500 text-white'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Visual Balance Beam */}
            <div className="rounded-xl border border-slate-800 bg-[#070B14] p-6 space-y-6">
              <div className="text-center">
                {!eqState.expanded ? (
                  <div className="text-2xl font-mono font-semibold text-slate-100">
                    {BALANCE_PRESETS[presetIdx].label}
                  </div>
                ) : (
                  <div className="text-2xl font-mono font-semibold text-cyan-300">
                    {formatSide(eqState.xL, eqState.cL)} = {formatSide(eqState.xR, eqState.cR)}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-6 items-end pt-2">
                <div className="rounded-lg border border-blue-500/30 bg-blue-950/20 p-4 min-h-[120px] flex flex-col justify-between items-center">
                  <div className="flex flex-wrap justify-center gap-2">
                    {Array.from({ length: Math.max(0, eqState.xL) }).map((_, i) => (
                      <span
                        key={`xl-${i}`}
                        className="px-2.5 py-1.5 rounded bg-blue-600/30 border border-blue-400 text-xs font-mono text-cyan-200"
                      >
                        x
                      </span>
                    ))}
                    {eqState.cL !== 0 && (
                      <span
                        className={`px-2.5 py-1.5 rounded border text-xs font-mono ${
                          eqState.cL > 0
                            ? 'bg-violet-600/25 border-violet-400 text-violet-200'
                            : 'bg-rose-600/25 border-rose-400 text-rose-200'
                        }`}
                      >
                        {eqState.cL > 0 ? `+${eqState.cL}` : eqState.cL}
                      </span>
                    )}
                  </div>
                  <div className="w-full h-1.5 bg-slate-600 rounded-full mt-4" />
                  <span className="text-[11px] text-slate-400 mt-1">Left Hand Side (LHS)</span>
                </div>

                <div className="rounded-lg border border-cyan-500/30 bg-cyan-950/15 p-4 min-h-[120px] flex flex-col justify-between items-center">
                  <div className="flex flex-wrap justify-center gap-2">
                    {Array.from({ length: Math.max(0, eqState.xR) }).map((_, i) => (
                      <span
                        key={`xr-${i}`}
                        className="px-2.5 py-1.5 rounded bg-blue-600/30 border border-blue-400 text-xs font-mono text-cyan-200"
                      >
                        x
                      </span>
                    ))}
                    <span className="px-2.5 py-1.5 rounded bg-violet-600/25 border border-violet-400 text-xs font-mono text-violet-200">
                      {eqState.cR}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-600 rounded-full mt-4" />
                  <span className="text-[11px] text-slate-400 mt-1">Right Hand Side (RHS)</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                {!eqState.expanded && (
                  <button
                    type="button"
                    onClick={() => applyBalanceOp('expand')}
                    className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white"
                  >
                    Distribute Bracket (2×x + 2×3)
                  </button>
                )}
                {eqState.expanded && eqState.xR > 0 && (
                  <button
                    type="button"
                    onClick={() => applyBalanceOp('sub-x')}
                    className="px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white"
                  >
                    Subtract {eqState.xR === 1 ? 'x' : `${eqState.xR}x`} from Both Sides
                  </button>
                )}
                {eqState.expanded && eqState.cL > 0 && (
                  <button
                    type="button"
                    onClick={() => applyBalanceOp('sub-const')}
                    className="px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium text-white"
                  >
                    Subtract {eqState.cL} from Both Sides
                  </button>
                )}
                {eqState.expanded && eqState.cL < 0 && (
                  <button
                    type="button"
                    onClick={() => applyBalanceOp('add-const')}
                    className="px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-medium text-white"
                  >
                    Add {Math.abs(eqState.cL)} to Both Sides
                  </button>
                )}
                {eqState.expanded && eqState.cL === 0 && eqState.xR === 0 && eqState.xL > 1 && (
                  <button
                    type="button"
                    onClick={() => applyBalanceOp('div-x')}
                    className="px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-medium text-white"
                  >
                    Divide Both Sides by {eqState.xL}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => selectBalancePreset(presetIdx)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-700 bg-slate-900 text-xs text-slate-300 hover:text-white"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Reset
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-4">
            <h3 className="text-base font-semibold text-slate-100">Transformation Log</h3>
            <div className="space-y-2">
              {eqState.history.map((line, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-slate-800 bg-[#070B14] px-3 py-2.5 text-xs font-mono text-slate-200 flex items-start gap-2"
                >
                  <ArrowRight className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{line}</span>
                </div>
              ))}
            </div>
            {isSolved && (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-950/25 p-3.5 text-xs text-emerald-200">
                Equation balanced and solved: <span className="font-mono font-bold">x = {eqState.cR}</span>. Both pans stay equal at every step!
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'distributive' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <Grid className="w-4 h-4 text-cyan-400" />
              <h2 className="text-base font-semibold text-slate-100">
                Why k(ax + b) = kax + kb (Area Model)
              </h2>
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-400">Outer k = {distK}</span>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={distK}
                  onChange={(e) => setDistK(Number(e.target.value))}
                  className="w-full lab-slider"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Coeff a = {distA}</span>
                <input
                  type="range"
                  min={1}
                  max={4}
                  value={distA}
                  onChange={(e) => setDistA(Number(e.target.value))}
                  className="w-full lab-slider"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-400">Const b = {distB}</span>
                <input
                  type="range"
                  min={1}
                  max={6}
                  value={distB}
                  onChange={(e) => setDistB(Number(e.target.value))}
                  className="w-full lab-slider"
                />
              </label>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#070B14] p-5">
              <div className="flex items-stretch gap-1 max-w-md mx-auto">
                <div className="flex items-center justify-center pr-3 font-mono text-sm text-cyan-300">
                  {distK}
                </div>
                <div
                  className="flex-1 rounded-l-lg border border-blue-400/60 bg-blue-500/20 flex flex-col items-center justify-center p-4"
                  style={{ minHeight: `${distK * 36}px` }}
                >
                  <span className="font-mono text-xs text-slate-300">
                    {distK} × ({distA === 1 ? 'x' : `${distA}x`})
                  </span>
                  <span className="font-mono text-base font-bold text-cyan-200 mt-1">
                    = {distK * distA}x
                  </span>
                </div>
                <div
                  className="w-32 rounded-r-lg border border-violet-400/60 bg-violet-500/20 flex flex-col items-center justify-center p-4"
                  style={{ minHeight: `${distK * 36}px` }}
                >
                  <span className="font-mono text-xs text-slate-300">
                    {distK} × {distB}
                  </span>
                  <span className="font-mono text-base font-bold text-violet-200 mt-1">
                    = {distK * distB}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-4">
            <h3 className="text-base font-semibold text-slate-100">Algebraic Identity Proof</h3>
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-4">
              <MathTex
                display
                latex={`${distK}(${distA === 1 ? '' : distA}x + ${distB}) = ${distK * distA}x + ${distK * distB}`}
              />
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">
              The height of the rectangle is <span className="font-mono text-cyan-300">{distK}</span>, and its width is split into two parts: <span className="font-mono">{distA === 1 ? 'x' : `${distA}x`}</span> and <span className="font-mono">{distB}</span>. Multiplying the height only by the first part would leave the violet corner uncounted!
            </p>
          </div>
        </div>
      )}

      {tab === 'substitution' && (
        <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                Expression Substitution & Pattern Table
              </h2>
              <p className="text-xs text-slate-400">
                Enter any expression in x (like 2x + 3, x^2 + 1, or 3(x + 1)) to inspect its pattern
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                aria-label="Algebraic expression in x"
                value={subExpr}
                onChange={(e) => setSubExpr(e.target.value)}
                className="px-3 py-1.5 rounded-lg bg-[#070B14] border border-slate-700 font-mono text-sm text-cyan-200 focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => setSubExpr('x^2 + 1')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-700 text-xs text-slate-300 hover:text-white"
              >
                <Sparkles className="w-3.5 h-3.5 text-violet-400" /> x² + 1
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
            {[1, 2, 3, 4, 5, 6].map((val) => {
              const out = evaluateMathExpression(subExpr, { x: val });
              return (
                <div
                  key={val}
                  className="rounded-lg border border-slate-800 bg-[#070B14] p-3 text-center"
                >
                  <div className="text-xs font-mono text-slate-400">x = {val}</div>
                  <div className="text-lg font-mono font-semibold text-cyan-300 mt-1 tabular-nums">
                    {out !== null ? Math.round(out * 100) / 100 : '—'}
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
