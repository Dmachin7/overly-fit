import { useApp } from '../App'

export default function UserSwitcher() {
  const { users, currentUser, setCurrentUserId } = useApp()

  return (
    <header className="sticky top-0 z-20 bg-zinc-950/95 backdrop-blur border-b border-zinc-800 px-4 py-3 safe-pt">
      <div className="flex items-center justify-between">
        <span className="text-lg font-bold tracking-tight text-brand-400">Overly Fit 🏋️</span>
        <div className="flex gap-1 bg-zinc-800 rounded-xl p-1">
          {users.map(u => (
            <button
              key={u.id}
              onClick={() => setCurrentUserId(u.id)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                currentUser.id === u.id
                  ? 'bg-brand-500 text-white shadow'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {u.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  )
}
