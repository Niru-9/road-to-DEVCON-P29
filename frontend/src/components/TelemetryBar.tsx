import React from 'react';
import { Layers, Timer, Users, CircleDot } from 'lucide-react';
import { phaseLabel } from '../lib/format';
import type { RoundSummary } from '../types';

interface TelemetryBarProps {
  summary: RoundSummary;
}

export const TelemetryBar: React.FC<TelemetryBarProps> = ({ summary }) => {
  return (
    <div className="w-full bg-obsidian-surface/90 border-y border-obsidian-border py-4 px-6 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-y-4 gap-x-8 text-xs sm:text-sm font-medium text-mist/80">
        <div className="flex items-center space-x-2.5">
          <Layers className="w-4 h-4 text-cornflower shrink-0" />
          <span>
            MATCHING POOL: <strong className="text-canvas font-bold ml-1">{summary.matchingPoolEth} ETH</strong>
          </span>
        </div>

        <div className="hidden lg:block text-mist/20">|</div>

        <div className="flex items-center space-x-2.5">
          <Timer className="w-4 h-4 text-pear shrink-0" />
          <span>
            ROUND STATE: <strong className="text-pear font-bold ml-1">{phaseLabel(summary.phase)}</strong>
          </span>
        </div>

        <div className="hidden lg:block text-mist/20">|</div>

        <div className="flex items-center space-x-2.5">
          <Users className="w-4 h-4 text-cornflower shrink-0" />
          <span>
            INDEXED CONTRIBUTORS: <strong className="text-canvas font-bold ml-1">{summary.uniqueContributors}</strong>
          </span>
        </div>

        <div className="hidden lg:block text-mist/20">|</div>

        <div className="flex items-center space-x-2.5">
          <CircleDot className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            TOTAL CONTRIBUTIONS: <strong className="text-canvas font-bold ml-1">{summary.totalContributionsEth} ETH</strong>
          </span>
        </div>
      </div>
    </div>
  );
};
