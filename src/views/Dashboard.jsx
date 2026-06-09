import { useApp } from '../App'

export default function Dashboard() {
  const { currentUser, workouts, templates, navigate } = useApp()

  const userWorkouts = workouts
    .filter(w => w.userId === currentUser.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  const recentWorkouts = userWorkouts.slice(0, 3)
  const totalWorkouts = userWorkouts.length

  const lastWorkout = recentWorkouts[0]

  return (
    <div className="p-4 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">
          Hey, {currentUser.label} 👋
        </h1>
        <p className="text-zinc-400 text-sm mt-1">
          {totalWorkouts === 0
            ? 'No workouts logged yet. Let\'s get started!'
            : `${totalWorkouts} workout${totalWorkouts !== 1 ? 's' : ''} logged`}
        </p>
      </div>

      {/* Quick Start */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => navigate('log-workout')}
          className="bg-brand-600 hover:bg-brand-500 active:bg-brand-700 text-white rounded-2xl p-5 text-left transition-colors"
        >
          <div className="text-2xl mb-2">💪</div>
          <div className="font-bold text-base">Start Workout</div>
          <div className="text-brand-300 text-xs mt-1">Pick a template</div>
        </button>
        <button
          onClick={() => navigate('templates')}
          className="bg-zinc-800 hover:bg-zinc-700 active:bg-zinc-900 rounded-2xl p-5 text-left transition-colors"
        >
          <div className="text-2xl mb-2">📋</div>
          <div className="font-bold text-base">Templates</div>
          <div className="text-zinc-400 text-xs mt-1">
            {templates.length} saved
          </div>
        </button>
      </div>

      {/* Last Workout */}
      {lastWorkout && (
        <section>
          <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">
            Last Workout
          </h2>
          <button
            onClick={() => navigate('workout-detail', lastWorkout)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-4 text-left hover:border-zinc-700 transition-colors"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <div className="font-semibold text-zinc-100">{lastWorkout.templateName}</div>
                <div className="text-zinc-500 text-sm mt-0.5">
                  {formatDate(lastWorkout.date)}
                </div>
              </div>
              <span className="text-zinc-500">›</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {lastWorkout.exercises.slice(0, 4).map(ex => (
                <span key={ex.name} className="text-xs bg-zinc-800 text-zinc-400 px-2 py-1 rounded-lg">
                  {ex.name}
                </span>
              ))}
              {lastWorkout.exercises.length > 4 && (
                <span className="text-xs text-zinc-600 px-1 py-1">
                  +{lastWorkout.exercises.length - 4} more
                </span>
              )}
            </div>
          </button>
        </section>
      )}

      {/* Recent Workouts */}
      {recentWorkouts.length > 1 && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Recent Activity
            </h2>
            <button
              onClick={() => navigate('history')}
              className="text-xs text-brand-400 font-medium"
            >
              See all
            </button>
          </div>
          <div className="space-y-2">
            {recentWorkouts.slice(1).map(w => (
              <button
                key={w.id}
                onClick={() => navigate('workout-detail', w)}
                className="w-full flex items-center justify-between bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 hover:border-zinc-700 transition-colors"
              >
                <div>
                  <div className="text-sm font-medium text-zinc-200">{w.templateName}</div>
                  <div className="text-xs text-zinc-500">{formatDate(w.date)}</div>
                </div>
                <div className="flex items-center gap-2 text-xs text-zinc-500">
                  <span>{w.exercises.length} exercises</span>
                  <span>›</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Empty state */}
      {workouts.length === 0 && (
        <div className="text-center py-8 text-zinc-500">
          <div className="text-4xl mb-3">🏋️</div>
          <p className="text-sm">Your workout history will appear here.</p>
          <p className="text-sm">Start by logging a workout above!</p>
        </div>
      )}
    </div>
  )
}

function formatDate(dateStr) {
  const d = new Date(dateStr)
  const now = new Date()
  const diff = now - d
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days} days ago`
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
