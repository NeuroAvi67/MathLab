import React from 'react';
import { ArrowRight, Box, Compass, LineChart, Sigma, Triangle } from 'lucide-react';
import { NavPageId } from '../math/types';

interface InteractiveLabsHubPageProps {
  onNavigate: (page: NavPageId) => void;
}

const LAB_CARDS: Array<{
  id: NavPageId;
  title: string;
  subtitle: string;
  highlights: string[];
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    id: 'algebra-lab',
    title: 'Algebra Laboratory',
    subtitle: 'Manipulate algebra tiles, balance equations on a live scale, and inspect distributive area models.',
    highlights: ['Algebra Tiles (2x + 3x + 4)', 'Balance Scale Solver', 'Distributive Area & Substitution'],
    icon: Sigma,
  },
  {
    id: 'geometry-lab',
    title: 'Geometry Laboratory',
    subtitle: 'Drag rays, measure angles with a live protractor, tilt parallel transversals, and reflect shapes.',
    highlights: ['Protractor & Angles', 'Parallel Transversals', 'Polygons, Circles & Symmetry'],
    icon: Compass,
  },
  {
    id: 'triangle-explorer',
    title: 'Triangle Explorer',
    subtitle: 'Construct triangles dynamically with instant classification, inequality checks, and the 180° parallel proof.',
    highlights: ['180° Parallel Proof Slider', 'Pythagorean Visual Squares', 'Live Area, Perimeter & Altitude'],
    icon: Triangle,
  },
  {
    id: 'graphing-lab',
    title: 'Graphing & Data Handling Lab',
    subtitle: 'Plot linear and quadratic equations, edit live Bar/Pie/Line datasets, and run probability experiments.',
    highlights: ['Coordinate Function Plotter', 'Mean, Median & Mode Studio', 'Marble Jar Probability Simulator'],
    icon: LineChart,
  },
  {
    id: 'mensuration-lab',
    title: 'Mensuration Laboratory',
    subtitle: 'Adjust 2D and 3D dimensions dynamically to visualize unit squares, circle sectors, and cubic layers.',
    highlights: ['Square, Rectangle & Triangle Grids', 'Circle πr² Sector Proof', '3D Cube, Cuboid & Cylinder'],
    icon: Box,
  },
];

export const InteractiveLabsHubPage: React.FC<InteractiveLabsHubPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Interactive Laboratories</h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Hands-on mathematical sandboxes where every manipulation updates measurements and proofs live
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {LAB_CARDS.map(({ id, title, subtitle, highlights, icon: Icon }) => (
          <div
            key={id}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 flex flex-col justify-between gap-4 hover:border-blue-500/60 transition-colors"
          >
            <div className="space-y-3">
              <div className="w-9 h-9 rounded-lg bg-blue-500/15 text-blue-600 dark:text-cyan-300 flex items-center justify-center">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{subtitle}</p>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300 pt-1">
                {highlights.map((h) => (
                  <li key={h}>• {h}</li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => onNavigate(id)}
              className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors"
            >
              <span>Launch {title}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
