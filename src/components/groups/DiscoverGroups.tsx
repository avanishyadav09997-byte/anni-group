import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Group } from '../../types';
import { Search, Compass, Users, Check, Plus, Globe, X, Loader2 } from 'lucide-react';

interface DiscoverGroupsProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES: ('All' | Group['category'])[] = ['All', 'General', 'Tech', 'Education', 'Sports', 'Art', 'Gaming'];

export const DiscoverGroups: React.FC<DiscoverGroupsProps> = ({ isOpen, onClose }) => {
  const { publicGroups, fetchPublicGroups, groups, joinGroupCode, setActiveGroupId, appConfig } = useApp();
  const [selectedCat, setSelectedCat] = useState<'All' | Group['category']>('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [joiningId, setJoiningId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      fetchPublicGroups().finally(() => setLoading(false));
    }
  }, [isOpen, fetchPublicGroups]);

  if (!isOpen) return null;

  const filteredGroups = publicGroups.filter((g) => {
    const matchesCat = selectedCat === 'All' || g.category === selectedCat;
    const matchesSearch =
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.description.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleJoin = async (group: Group) => {
    setJoiningId(group.id);
    const res = await joinGroupCode(group.joinCode);
    setJoiningId(null);
    if (res.ok) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl flex flex-col max-h-[85vh] text-zinc-100">
        <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 flex items-center justify-center text-xl">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Discover Public Groups</h2>
              <p className="text-xs text-zinc-400">
                Browse open groups on {appConfig.appName}. Private groups require an invite code.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-zinc-800 bg-zinc-900/80 space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search public groups..."
              className="w-full pl-10 pr-4 py-2.5 bg-zinc-950 border border-zinc-800 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCat(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  selectedCat === cat
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200 border border-zinc-800'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-2 gap-4 custom-scrollbar">
          {loading ? (
            <div className="col-span-2 py-12 flex items-center justify-center gap-2 text-zinc-400 text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading public groups...
            </div>
          ) : filteredGroups.length === 0 ? (
            <div className="col-span-2 py-12 text-center text-zinc-500 text-sm">
              {search
                ? `No public groups found matching "${search}".`
                : 'No public groups yet. Create one or join a private group using an invite code!'}
            </div>
          ) : (
            filteredGroups.map((group) => {
              const isMember = groups.some((g) => g.id === group.id);
              const isJoining = joiningId === group.id;

              return (
                <div
                  key={group.id}
                  className="bg-zinc-950 border border-zinc-800/80 hover:border-zinc-700/80 rounded-2xl p-4 flex flex-col justify-between transition-all shadow-sm"
                >
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-2xl shrink-0">
                        {group.icon}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-semibold text-white text-sm truncate">{group.name}</h3>
                        <div className="flex items-center gap-2 mt-0.5 text-[10px] text-zinc-400">
                          <span className="px-1.5 py-0.5 bg-zinc-800 border border-zinc-700 rounded font-medium">
                            {group.category}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3 text-zinc-500" />
                            {group.memberCount} member{group.memberCount === 1 ? '' : 's'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                      {group.description}
                    </p>
                  </div>

                  <div className="pt-4 mt-3 border-t border-zinc-900 flex items-center justify-between">
                    <div className="text-[10px] font-mono text-zinc-500 flex items-center gap-1">
                      <Globe className="w-3 h-3 text-emerald-400" />
                      {group.joinCode}
                    </div>

                    {isMember ? (
                      <button
                        onClick={() => {
                          setActiveGroupId(group.id);
                          onClose();
                        }}
                        className="px-3.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium rounded-xl flex items-center gap-1.5 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Open
                      </button>
                    ) : (
                      <button
                        disabled={isJoining}
                        onClick={() => handleJoin(group)}
                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white text-xs font-medium rounded-xl flex items-center gap-1.5 shadow-sm transition-all"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        {isJoining ? 'Joining...' : 'Join'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
