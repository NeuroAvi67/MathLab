import React, { useState } from 'react';
import { InteractiveDemoType } from '../math/types';
import { getFactors, getPrimeFactors, isPrime, lcm } from '../math/expressionEval';

interface ConceptMiniLabProps {
  demoType: InteractiveDemoType;
}

export const ConceptMiniLab: React.FC<ConceptMiniLabProps> = ({ demoType }) => {
  const [a, setA] = useState(-3);
  const [b, setB] = useState(-2);
  const [frac1Num, setFrac1Num] = useState(1);
  const [frac1Den, setFrac1Den] = useState(2);
  const [frac2Num, setFrac2Num] = useState(1);
  const [frac2Den, setFrac2Den] = useState(3);
  const [factorTarget, setFactorTarget] = useState(24);
  const [pctVal, setPctVal] = useState(25);
  const [ratioA, setRatioA] = useState(2);
  const [ratioB, setRatioB] = useState(5);
  const [scaleK, setScaleK] = useState(2);

  if (demoType === 'number-line-integers') {
    const product = a * b;
    const clampedPos = Math.max(-12, Math.min(12, product));
    const percentPos = ((clampedPos + 12) / 24) * 100;
    return (
      <div className="rounded-xl border border-slate-800 bg-[#090F1D] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-semibold text-slate-100">
            Interactive Number Line Direction Walker
          </div>
          <div className="font-mono text-sm text-cyan-300 tabular-nums">
            ({a}) × ({b}) = {product > 0 ? `+${product}` : product}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Steps & Direction (a)</span>
              <span className="font-mono text-slate-200">{a}</span>
            </div>
            <input
              type="range"
              min={-4}
              max={4}
              value={a}
              onChange={(e) => setA(Number(e.target.value))}
              className="w-full lab-slider"
            />
          </label>
          <label className="block space-y-1">
            <div className="flex justify-between text-xs text-slate-400">
              <span>Step Size & Facing (b)</span>
              <span className="font-mono text-slate-200">{b}</span>
            </div>
            <input
              type="range"
              min={-3}
              max={3}
              value={b}
              onChange={(e) => setB(Number(e.target.value))}
              className="w-full lab-slider"
            />
          </label>
        </div>

        <div className="relative pt-7 pb-4 px-3">
          <div className="h-1 bg-slate-700 rounded-full relative">
            <div
              className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-cyan-400 border-2 border-[#070B14] transition-all duration-150"
              style={{ left: `${percentPos}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] font-mono text-slate-400 mt-2">
            {[-12, -8, -4, 0, 4, 8, 12].map((tick) => (
              <span key={tick} className={tick === 0 ? 'text-blue-400 font-semibold' : ''}>
                {tick}
              </span>
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-300">
          {a < 0 && b < 0
            ? `Facing left (${b}) and walking backward (${a}) moves ${Math.abs(a)}×${Math.abs(b)} = +${product} forward into positive territory.`
            : a * b < 0
            ? `Opposite signs mean one direction points left, landing at ${product}.`
            : `Same positive signs move steadily right to +${product}.`}
        </p>
      </div>
    );
  }

  if (demoType === 'fraction-slicer') {
    const commonDen = lcm(frac1Den, frac2Den);
    const eq1 = frac1Num * (commonDen / frac1Den);
    const eq2 = frac2Num * (commonDen / frac2Den);
    const sumNum = eq1 + eq2;
    return (
      <div className="rounded-xl border border-slate-800 bg-[#090F1D] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-semibold text-slate-100">
            Interactive Common-Denominator Slicer
          </div>
          <div className="font-mono text-sm text-cyan-300 tabular-nums">
            {frac1Num}/{frac1Den} + {frac2Num}/{frac2Den} = {eq1}/{commonDen} + {eq2}/{commonDen} = {sumNum}/{commonDen}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <label className="space-y-1">
            <span className="text-slate-400">Frac 1 Num: {frac1Num}</span>
            <input
              type="range"
              min={1}
              max={frac1Den}
              value={Math.min(frac1Num, frac1Den)}
              onChange={(e) => setFrac1Num(Number(e.target.value))}
              className="w-full lab-slider"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">Frac 1 Den: {frac1Den}</span>
            <input
              type="range"
              min={2}
              max={6}
              value={frac1Den}
              onChange={(e) => {
                const d = Number(e.target.value);
                setFrac1Den(d);
                if (frac1Num > d) setFrac1Num(d);
              }}
              className="w-full lab-slider"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">Frac 2 Num: {frac2Num}</span>
            <input
              type="range"
              min={1}
              max={frac2Den}
              value={Math.min(frac2Num, frac2Den)}
              onChange={(e) => setFrac2Num(Number(e.target.value))}
              className="w-full lab-slider"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">Frac 2 Den: {frac2Den}</span>
            <input
              type="range"
              min={2}
              max={6}
              value={frac2Den}
              onChange={(e) => {
                const d = Number(e.target.value);
                setFrac2Den(d);
                if (frac2Num > d) setFrac2Num(d);
              }}
              className="w-full lab-slider"
            />
          </label>
        </div>

        <div className="space-y-2">
          <div className="text-xs text-slate-400">
            First Bar ({frac1Num}/{frac1Den} = {eq1}/{commonDen})
          </div>
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${commonDen}, minmax(0, 1fr))` }}>
            {Array.from({ length: commonDen }).map((_, idx) => (
              <div
                key={idx}
                className={`h-6 rounded-sm border ${
                  idx < eq1
                    ? 'bg-blue-500/70 border-blue-400'
                    : 'bg-slate-900 border-slate-800'
                }`}
              />
            ))}
          </div>
          <div className="text-xs text-slate-400">
            Second Bar ({frac2Num}/{frac2Den} = {eq2}/{commonDen})
          </div>
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${commonDen}, minmax(0, 1fr))` }}>
            {Array.from({ length: commonDen }).map((_, idx) => (
              <div
                key={idx}
                className={`h-6 rounded-sm border ${
                  idx < eq2
                    ? 'bg-violet-500/70 border-violet-400'
                    : 'bg-slate-900 border-slate-800'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (demoType === 'factors-primes') {
    const factors = getFactors(factorTarget);
    const primes = getPrimeFactors(factorTarget);
    const primeStatus = isPrime(factorTarget);
    return (
      <div className="rounded-xl border border-slate-800 bg-[#090F1D] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-semibold text-slate-100">
            Prime Atoms & Factor Explorer
          </div>
          <span className="font-mono text-xs text-cyan-300">
            {factorTarget} is {primeStatus ? 'Prime (only 2 factors)' : 'Composite'}
          </span>
        </div>
        <label className="block space-y-1">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Inspect Number</span>
            <span className="font-mono text-slate-100">{factorTarget}</span>
          </div>
          <input
            type="range"
            min={2}
            max={60}
            value={factorTarget}
            onChange={(e) => setFactorTarget(Number(e.target.value))}
            className="w-full lab-slider"
          />
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg border border-slate-800 bg-[#0D1424] p-3">
            <div className="text-slate-400 mb-1">All Factors ({factors.length})</div>
            <div className="font-mono text-slate-100">{factors.join(', ')}</div>
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#0D1424] p-3">
            <div className="text-slate-400 mb-1">Prime Factorization</div>
            <div className="font-mono text-cyan-300">{primes.join(' × ')}</div>
          </div>
        </div>
      </div>
    );
  }

  if (demoType === 'percentage-grid' || demoType === 'ratio-mixer') {
    return (
      <div className="rounded-xl border border-slate-800 bg-[#090F1D] p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-semibold text-slate-100">
            100-Square Percentage Grid & Ratio Scaler
          </div>
          <div className="font-mono text-xs text-cyan-300 tabular-nums">
            {pctVal}% = {pctVal}/100 · Ratio {ratioA}:{ratioB} × {scaleK} = {ratioA * scaleK}:{ratioB * scaleK}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div className="grid grid-cols-10 gap-1 max-w-[220px]">
            {Array.from({ length: 100 }).map((_, idx) => (
              <div
                key={idx}
                className={`w-4 h-4 rounded-[2px] ${
                  idx < pctVal ? 'bg-cyan-400' : 'bg-slate-800'
                }`}
              />
            ))}
          </div>
          <div className="space-y-3 text-xs">
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-400">
                <span>Percentage Shaded</span>
                <span className="font-mono text-slate-100">{pctVal}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={pctVal}
                onChange={(e) => setPctVal(Number(e.target.value))}
                className="w-full lab-slider"
              />
            </label>
            <label className="block space-y-1">
              <div className="flex justify-between text-slate-400">
                <span>Ratio Multiplier (k)</span>
                <span className="font-mono text-slate-100">×{scaleK}</span>
              </div>
              <input
                type="range"
                min={1}
                max={6}
                value={scaleK}
                onChange={(e) => setScaleK(Number(e.target.value))}
                className="w-full lab-slider"
              />
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setRatioA(2);
                  setRatioB(5);
                }}
                className="px-2.5 py-1 rounded border border-slate-700 text-slate-300 hover:text-white"
              >
                Syrup 2:5
              </button>
              <button
                type="button"
                onClick={() => {
                  setRatioA(3);
                  setRatioB(4);
                }}
                className="px-2.5 py-1 rounded border border-slate-700 text-slate-300 hover:text-white"
              >
                Mix 3:4
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-800 bg-[#090F1D] p-4 text-xs text-slate-300">
      Open the dedicated interactive Laboratory module for this topic using the button above to drag shapes, manipulate equations, and inspect live proofs.
    </div>
  );
};
