import { useApp } from '../App'
import { uid } from '../utils/id'

export default function Templates() {
  const { templates, deleteTemplate, navigate } = useApp()

  function handleNew() {
    navigate('template-editor', {
      id: uid(),
      name: '',
      exercises: [],
    })
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Templates</h1>
        <button
          onClick={handleNew}
          className="bg-brand-600 hover:bg-brand-500 active:bg-brand-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
        >
          + New
        </button>
      </div>

      {templates.length === 0 ? (
        <div className="text-center py-16 text-zinc-500">
          <div className="text-4xl mb-3">📋</div>
          <p className="font-medium text-zinc-400">No templates yet</p>
          <p className="text-sm mt-1">Create one to get started</p>
        </div>
      ) : (
        <div className="space-y-3">
          {templates.map(t => (
            <div
              key={t.id}
              className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h2 className="font-semibold text-zinc-100">{t.name}</h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {t.exercises.length} exercise{t.exercises.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => navigate('template-editor', t)}
                    className="text-zinc-400 hover:text-zinc-200 p-2 rounded-lg hover:bg-zinc-800 transition-colors"
                  >
                    <EditIcon />
                  </button>
                  <button
                    onClick={() => {
                      if (confirm(`Delete "${t.name}"?`)) deleteTemplate(t.id)
                    }}
                    className="text-zinc-600 hover:text-red-400 p-2 rounded-lg hover:bg-zinc-800 transition-colors"
                  >
                    <TrashIcon />
                  </button>
                </div>
              </div>
              <div className="space-y-1">
                {t.exercises.map(ex => (
                  <div key={ex.id} className="flex items-center gap-2 text-sm text-zinc-400">
                    <span className="text-zinc-600 w-4 text-center">·</span>
                    <span className="flex-1">{ex.name}</span>
                    <span className="text-zinc-600 text-xs">
                      {ex.sets}×{ex.reps}
                      {ex.weight > 0 ? ` @ ${ex.weight}lb` : ''}
                    </span>
                  </div>
                ))}
              </div>
              <button
                onClick={() => navigate('log-workout', t)}
                className="mt-4 w-full bg-brand-600 hover:bg-brand-500 active:bg-brand-700 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors"
              >
                Start This Workout
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function EditIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  )
}
