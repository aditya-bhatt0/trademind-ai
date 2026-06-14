import { Search } from 'lucide-react'

export default function SearchBar({ value, onChange, placeholder = 'Search…', onSubmit }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit?.()
      }}
      className="relative w-full"
    >
      <div className="flex items-center gap-2 bg-black/30 border border-neon-500/15 rounded-full px-3 sm:px-4 py-2">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="bg-transparent outline-none flex-1 text-sm placeholder:text-slate-500"
        />
        <div className="hidden md:flex items-center gap-2 text-[11px] text-slate-500">
          <span className="px-2 py-1 rounded-lg border border-slate-700/50 bg-black/20">⌘</span>
          <span className="px-2 py-1 rounded-lg border border-slate-700/50 bg-black/20">K</span>
        </div>
      </div>
    </form>
  )
}

