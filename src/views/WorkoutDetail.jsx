import { useApp } from '../App'
import { getExerciseHistory, bestSet } from '../utils/progress'

export default function WorkoutDetail() {
  const { viewParam: workout, workouts, currentUser, navigate } = useApp()

  if (!workout) {
    navigate('history')
    return null
  }

  const totalSets = workout.exercises.reduce((sum, ex) => sum + ex.sets.length, 0)
  const totalVolume = workout.exercises.reduce((sum, ex) =>
    sum + ex.sets.reduce((s, set) => s + (set.weight || 0) * (set.reps || 0), 0), 0
  )

  return (
    <div className="p-4 space-y-5 pb-8">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('history')}
          className="p-2 text-zinc-400 hover:text-zinc-200 rounded-lg hover:bg-zinc-800 transition-colors"
        >
          <BackIcon />
        </button>
        <div>
          <h1 className="text-xl font-bold">{workout.templateName}</h1>
          <div className="text-sm text-zinc-500">
            {formatDate(workout.date)}
            {workout.duration ? ` · ${Math.floor(workout.duration / 60)}min` : ''}
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Exercises" value={workout.exercises.length} />
        <StatCard label="Total Sets" value={totalSets} />
        <StatCard label="Volume" value={totalVolume > 0 ? `${Math.round(totalVolume / 1000)}k lb` : '—'} />
      </div>

      {/* Exercises */}
      <div className="space-y-4">
        {workout.exercises.map(ex => (
          <ExerciseDetail
            key={ex.name}
            exercise={ex}
            history={getExerciseHistory(workouts, currentUser.id, ex.name)}
            workoutDate={workout.date}
          />
        ))}
      </div>
    </div>
  )
}

function StatCard({ label, value }) {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 text-center">
      <div className="text-xl font-bold text-zinc-100">{value}</div>
      <div className="text-xs text-zinc-500 mt-0.5">{label}</div>
    </div>
  )
}

function ExerciseDetail({ exercise, history, workoutDate }) {
  const best = bestSet(exercise.sets)

  // Find the position of this workout in history to compare with previous
  const thisIdx = history.findIndex(h => h.date === workoutDate)
  const prevEntry = thisIdx > 0 ? history[thisIdx - 1] : null
  const prevBest = prevEntry ? bestSet(prevEntry.sets) : null

  let indicator = null
  if (prevBest && best) {
    const cur = (best.weight || 0) * (best.reps || 0)
    const prev = (prevBest.weight || 0) * (prevBest.reps || 0)
    indicator = cur > prev ? 'up' : cur < prev ? 'down' : 'same'
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4">
      <div className="flex items-center gap-2 mb-3">
        <h3 className="font-semibold text-zinc-100 flex-1">{exercise.name}</h3>
        {indicator === 'up' && (
          <span className="text-xs text-green-400 bg-green-900/40 border border-green-800 px-2 py-0.5 rounded-lg">
            ↑ Improved
          </span>
        )}
        {indicator === 'down' && (
          <span className="text-xs text-red-400 bg-red-900/40 border border-red-800 px-2 py-0.5 rounded-lg">
            ↓ Down
          </span>
        )}
        {indicator === 'same' && (
          <span className="text-xs text-zinc-500 bg-zinc-800 border border-zinc-700 px-2 py-0.5 rounded-lg">
            → Same
          </span>
        )}
      </div>

      {/* Set list */}
      <div className="space-y-1.5 mb-3">
        {exercise.sets.map((set, idx) => (
          <div key={idx} className="flex items-center gap-3 text-sm">
            <span className="text-zinc-600 w-6 text-center font-mono">{idx + 1}</span>
            <span className="text-zinc-300">
              {set.weight > 0 ? `${set.weight} lb` : 'BW'}
            </span>
            <span className="text-zinc-500">×</span>
            <span className="text-zinc-300">{set.reps} reps</span>
            {set.weight > 0 && (
              <span className="text-zinc-600 text-xs ml-auto">
                {(set.weight * set.reps).toLocaleString()} lb vol
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Mini progress chart */}
      {history.length > 1 && (
        <ProgressMini history={history} currentDate={workoutDate} />
      )}
    </div>
  )
}

function ProgressMini({ history, currentDate }) {
  const maxVol = Math.max(...history.map(h => {
    const b = bestSet(h.sets)
    return b ? (b.weight || 0) * (b.reps || 0) : 0
  }))

  if (maxVol === 0) return null

  return (
    <div className="mt-3 pt-3 border-t border-zinc-800">
      <div className="text-xs text-zinc-600 mb-2">Last {history.length} sessions</div>
      <div className="flex items-end gap-1 h-8">
        {history.map((h, idx) => {
          const b = bestSet(h.sets)
          const vol = b ? (b.weight || 0) * (b.reps || 0) : 0
          const pct = maxVol > 0 ? (vol / maxVol) * 100 : 0
          const isCurrentDate = h.date === currentDate
          return (
            <div
              key={idx}
              className="flex-1 flex flex-col items-center gap-1"
            >
              <div className="w-full relative flex items-end" style={{ height: '28px' }}>
                <div
                  className={`w-full rounded-sm transition-all ${
                    isCurrentDate ? 'bg-brand-500' : 'bg-zinc-700'
                  }`}
                  style={{ height: `${Math.max(pct, 8)}%` }}
                />
              </div>
            </div>
          )
        })}
      </div>
      <div className="flex justify-between text-xs text-zinc-700 mt-1">
        <span>{formatShort(history[0]?.date)}</span>
        <span>{formatShort(history[history.length - 1]?.date)}</span>
      </div>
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
  return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })
}

function formatShort(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function BackIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
  )
}
