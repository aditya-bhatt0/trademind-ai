import { Bell, Filter, Search, User } from 'lucide-react'

export default function Topbar({ title, subtitle, query, setQuery }) {
  return (
    <div className="sticky top-0 z-40">
      <div className="backdrop-blur bg-[#05060a]/70 border-b border-neon-500/10">
        <div className="max-w-[1240px] mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-start md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-bold">{title}</h1>
              </div>
              <p className="text-xs md:text-sm text-slate-300 mt-1">{subtitle}</p>
            </div>

            <div className="flex-1" />

            <div className="flex items-center gap-2">
              {/* Search */}
              <div className="hidden md:flex items-center gap-2 bg-black/30 border border-neon-500/15 rounded-2xl px-3 py-2 w-[320px]">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search strategies..."
                  className="bg-transparent outline-none flex-1 text-sm placeholder:text-slate-500"
                />
              </div>

              <button className="hidden sm:inline-flex items-center justify-center p-2.5 rounded-2xl bg-black/30 border border-neon-500/15 hover:bg-black/45 transition-all">
                <Filter className="w-4 h-4 text-neon-200" />
              </button>

              {/* Notification */}
              <button className="p-2.5 rounded-2xl bg-black/30 border border-neon-500/15 hover:bg-black/45 transition-all">
                <Bell className="w-4 h-4 text-neon-200" />
              </button>

              {/* Profile */}
              <div className="hidden lg:flex items-center gap-3 bg-black/30 border border-neon-500/15 rounded-2xl px-3 py-2">
                <div className="w-9 h-9 rounded-xl bg-neon-500/15 border border-neon-500/25 flex items-center justify-center">
                  <User className="w-4 h-4 text-neon-200" />
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold">Aditya</p>
                  <p className="text-xs text-slate-400">Trader Operator</p>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="md:hidden mt-3">
            <div className="flex items-center gap-2 bg-black/30 border border-neon-500/15 rounded-2xl px-3 py-2">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search strategies..."
                className="bg-transparent outline-none flex-1 text-sm placeholder:text-slate-500"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

