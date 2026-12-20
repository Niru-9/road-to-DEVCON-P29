import React from 'react';
import { ExternalLink, Tag, Sparkles, ArrowRight, AlertCircle } from 'lucide-react';
import { phaseLabel } from '../lib/format';
import type { NavigationPage, Project, RoundPhase } from '../types';

interface ActiveRoundsProps {
  projects: Project[];
  phase?: RoundPhase;
  networkName: string;
  canContribute: boolean;
  onSelectProject: (project: Project) => void;
  onNavigate: (page: NavigationPage) => void;
}

export const ActiveRounds: React.FC<ActiveRoundsProps> = ({
  projects,
  phase,
  networkName,
  canContribute,
  onSelectProject,
  onNavigate,
}) => {
  const isOpen = phase === 'open';

  return (
    <section id="rounds" className="py-20 px-6 sm:px-10 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <div>
          <div className="flex items-center space-x-3">
            <h2 className="text-3xl sm:text-4xl font-serif text-canvas tracking-tight">REGISTERED PROJECTS</h2>
            <span className="text-[11px] bg-obsidian-card text-mist border border-obsidian-border px-3 py-0.5 rounded-full font-semibold">
              {phaseLabel(phase)}
            </span>
          </div>
          <p className="text-sm text-mist/70 mt-1 max-w-xl">
            Projects registered in the configured {networkName} round. Figures are read from the indexer, not sample data.
          </p>
        </div>
      </div>

      {projects.length === 0 && (
        <div className="p-6 rounded-2xl border border-obsidian-border bg-obsidian-card text-sm text-mist/80 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-400" />
          No projects have been indexed for this round yet.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {projects.map((project) => (
          <div
            key={project.id}
            className="group bg-obsidian-card rounded-2xl border border-obsidian-border hover:border-cornflower/40 transition-all duration-300 p-6 flex flex-col justify-between space-y-5"
          >
            <div className={`w-full h-24 rounded-xl ${project.gradientClass} flex items-end p-4 border border-white/5`}>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-obsidian-deep/80 text-canvas border border-white/10 flex items-center space-x-1.5">
                <Tag className="w-3 h-3 text-pear" />
                <span>{project.tag}</span>
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-xl font-bold text-canvas">{project.name}</h3>
                <span className="text-[11px] font-medium text-pear shrink-0 bg-pear/10 px-2 py-0.5 rounded border border-pear/20">
                  {project.contributorCount} contributors
                </span>
              </div>
              <p className="text-sm text-mist/75 line-clamp-2">{project.description}</p>
            </div>

            <div className="space-y-3 pt-3 border-t border-obsidian-border">
              <div className="flex justify-between text-xs font-medium text-mist/80">
                <span className="text-canvas font-semibold">{project.contributionsEth} ETH contributed</span>
                <span>match {project.matchEth} ETH ({project.matchSource})</span>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => onSelectProject(project)}
                  disabled={!canContribute}
                  title={canContribute ? 'Open contribution panel' : 'Contributions are unavailable right now'}
                  className="w-full py-3 rounded-xl bg-obsidian-surface hover:bg-cornflower hover:text-obsidian-deep border border-obsidian-border text-canvas font-bold text-xs transition-all disabled:opacity-50 disabled:hover:bg-obsidian-surface disabled:hover:text-canvas flex items-center justify-center space-x-2"
                >
                  <Sparkles className="w-3.5 h-3.5 text-pear" />
                  <span>{isOpen ? 'Contribute' : `Contributions ${phaseLabel(phase)}`}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
                {!canContribute && (
                  <p className="text-[11px] text-amber-300 mt-2">
                    Connect an eligible wallet on the correct network while the round is open to contribute.
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 text-center">
        <button
          onClick={() => onNavigate('rounds')}
          className="inline-flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-mist hover:text-pear border border-mist/20 hover:border-pear/40 px-6 py-3 rounded-full transition-all"
        >
          <span>Explore all projects</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
