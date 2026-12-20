import { FundingCard } from '../components/FundingCard';
import React, { useState } from 'react';
import { Search, AlertCircle, Loader2 } from 'lucide-react';
import type { Project } from '../types';

interface ExplorePageProps {
  projects: Project[];
  dataLoading: boolean;
  onSelectProject: (project: Project) => void;
}

export const ExplorePage: React.FC<ExplorePageProps> = ({ projects, dataLoading, onSelectProject }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'mostBackers' | 'highestRaised' | 'id'>('highestRaised');

  const filtered = projects
    .filter((p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase()),
    )
    .sort((a, b) => {
      if (sortBy === 'mostBackers') return b.contributorCount - a.contributorCount;
      if (sortBy === 'highestRaised') return a.contributionsWei > b.contributionsWei ? -1 : a.contributionsWei < b.contributionsWei ? 1 : 0;
      return a.id - b.id;
    });

  return (
    <div className="py-12 px-6 sm:px-10 max-w-7xl mx-auto space-y-8">
      <div className="space-y-3">
        <h1 className="text-4xl sm:text-5xl font-serif text-canvas tracking-tight">Explore projects</h1>
        <p className="text-mist/75 text-sm max-w-2xl">
          Choose a project to inspect its funding and contribution options.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-mist/60 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Search projects"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-obsidian-surface border border-obsidian-border rounded-xl pl-10 pr-4 py-3 text-sm text-canvas outline-none focus:border-cornflower"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="bg-obsidian-surface border border-obsidian-border rounded-xl px-4 py-3 text-sm text-canvas"
        >
          <option value="highestRaised">Highest contributions</option>
          <option value="mostBackers">Most contributors</option>
          <option value="id">Registration order</option>
        </select>
      </div>

      {dataLoading && (
        <div className="flex items-center gap-2 text-sm text-mist">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading indexed data…
        </div>
      )}

      {filtered.length === 0 && !dataLoading && (
        <div className="p-6 rounded-2xl border border-obsidian-border bg-obsidian-card text-sm text-mist/80 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-400" />
          No projects match this search.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(p => <FundingCard key={p.id} id={p.id} name={p.name} tag={p.tag}
          count={p.contributorCount} direct={p.contributionsEth} match={p.matchEth}
          final={p.matchSource==='onchain'} onOpen={()=>onSelectProject(p)} />)}
      </div>
    </div>
  );
};
