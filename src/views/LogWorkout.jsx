import { useApp } from '../App'

export default function LogWorkout() {
  const { templates, navigate, viewParam } = useApp()

  // If we arrived here with a template pre-selected (from Templates view), go straight to session
  if (viewParam && viewParam.exercises) {
    navigate('workout-session', viewParam)
    return null
  }

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-xl font-bold">Start Workout</h1>
      <p className="text-zinc-500 text-sm">Pick a template to begin</p>

      {templates.length === 0 ? (
        <div className="text-center py-16 text-zinc-500">
          <div className="text-4xl mb-3">📋</div>
          <p className="font-medium text-zinc-400">No templates yet</p>
          <button
            onClick={() => navigate('templates')}
            className="mt-4 bg-brand-600 hover:bg-brand-500 text-white px-6 py-3 rounded-xl font-semibold text-sm"
          >
            Create a Template
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {templates.map(t => (
            <button
              key={t.id}
              onClick={() => navigate('workout-session', t)}
              className="w-full bg-zinc-900 border border-zinc-800 hover:border-brand-500 active:border-brand-600 rounded-2xl p-4 text-left transition-colors group"
            >
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-semibold text-zinc-100 group-hover:text-brand-400 transition-colors">
                  {t.name}
                </h2>
                <span className="text-brand-400 text-lg">›</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {t.exercises.map(ex => (
                  <span key={ex.id} className="text-xs bg-zinc-800 text-zinc-400 px-2 py-1 rounded-lg">
                    {ex.name}
                  </span>
                ))}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
