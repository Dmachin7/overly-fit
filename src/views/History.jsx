import { useApp } from '../App'

export default function History() {
  const { workouts, currentUser, deleteWorkout, navigate } = useApp()

  const userWorkouts = workouts
    .filter(w => w.userId === currentUser.id)
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  if (userWorkouts.length === 0) {
    return (
      <div className="p-4">
        <h1 className="text-xl font-bold mb-6">History</h1>
        <div className="text-center py-16 text-zinc-500">
          <div className="text-4xl mb-3">📊</div>
          <p className="font-medium text-zinc-400">No workouts yet</p>
          <p className="text-sm mt-1">Complete a workout to see it here</p>
        </div>
      </div>
    )
  }

  // Group by month
  const grouped = {}
  for (const w of userWorkouts) {
    const key = new Date(w.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long' })
    if (!grouped[key]) grouped[key] = []
    grouped[key].push(w)
  }

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">History</h1>
        <span className="text-xs text-zinc-500">
          {userWorkouts.length} workout{userWorkouts.length !== 1 ? 's' : ''}
        </span>
      </div>

      {Object.entries(grouped).map(([month, mWorkouts]) => (
        <section key={month}>
          <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">
            {month}
          </h2>
          <div className="space-y-2">
            {mWorkouts.map(w => (
              <WorkoutCard
                key={w.id}
                workout={w}
                allWorkouts={workouts}
                userId={currentUser.id}
                onView={() => navigate('workout-detail', w)}
                onDelete={() => {
                  if (confirm('Delete this workout?')) deleteWorkout(w.id)
                }}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

function WorkoutCard({ workout, allWorkouts, userId, onView, onDelete }) {
  const totalSets = workout.exercises.reduce((sum, ex) => sum + ex.sets.length, 0)
  const totalVolume = workout.exercises.reduce((sum, ex) =>
    sum + ex.sets.reduce((s, set) => s + (set.weight || 0) * (set.reps || 0), 0), 0
  )

  return (
    <div
      className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 hover:border-zinc-700 transition-colors cursor-pointer"
      onClick={onView}
    >
      <div className="flex items-start justify-between mb-2">
        <div>
          <div className="font-semibold text-zinc-100">{workout.templateName}</div>
          <div className="text-xs text-zinc-500 mt-0.5">
            {formatDate(workout.date)}
            {workout.duration ? ` · ${formatTime(workout.duration)}` : ''}
          </div>
        </div>
        <button
          onClick={e => { e.stopPropagation(); onDelete() }}
          className="p-1.5 text-zinc-700 hover:text-red-400 rounded-lg hover:bg-zinc-800 transition-colors"
        >
          <TrashIcon />
        </button>
      </div>
      <div className="flex gap-4 text-xs text-zinc-500 mb-3">
        <span>{workout.exercises.length} exercises</span>
        <span>{totalSets} sets</span>
        {totalVolume > 0 && <span>{(totalVolume).toLocaleString()}lb volume</span>}
      </div>
      <div className="space-y-1">
        {workout.exercises.slice(0, 3).map(ex => (
          <ExerciseRow key={ex.name} exercise={ex} allWorkouts={allWorkouts} userId={userId} workoutDate={workout.date} />
        ))}
        {workout.exercises.length > 3 && (
          <div className="text-xs text-zinc-600 pl-1">
            +{workout.exercises.length - 3} more exercises
          </div>
        )}
      </div>
    </div>
  )
}

function ExerciseRow({ exercise, allWorkouts, userId, workoutDate }) {
  const best = exercise.sets.reduce((b, s) => {
    const vol = (s.weight || 0) * (s.reps || 0)
    return vol > (b.weight || 0) * (b.reps || 0) ? s : b
  }, exercise.sets[0] || {})

  // Find previous workout with this exercise before this date
  const prev = allWorkouts
    .filter(w => w.userId === userId && new Date(w.date) < new Date(workoutDate))
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .find(w => w.exercises.some(e => e.name === exercise.name))

  let indicator = null
  if (prev) {
    const prevEx = prev.exercises.find(e => e.name === exercise.name)
    const prevBest = prevEx?.sets?.reduce((b, s) => {
      const vol = (s.weight || 0) * (s.reps || 0)
      return vol > (b.weight || 0) * (b.reps || 0) ? s : b
    }, prevEx.sets[0])
    if (prevBest && best) {
      const curVol = (best.weight || 0) * (best.reps || 0)
      const prevVol = (prevBest.weight || 0) * (prevBest.reps || 0)
      indicator = curVol > prevVol ? 'up' : curVol < prevVol ? 'down' : 'same'
    }
  }

  return (
    <div className="flex items-center gap-2 text-xs">
      {indicator === 'up' && <span className="text-green-400">↑</span>}
      {indicator === 'down' && <span className="text-red-400">↓</span>}
      {indicator === 'same' && <span className="text-zinc-600">→</span>}
      {!indicator && <span className="text-zinc-700">·</span>}
      <span className="text-zinc-400 flex-1">{exercise.name}</span>
      {best && (
        <span className="text-zinc-600">
          {exercise.sets.length} sets
          {best.weight > 0 ? ` · ${best.weight}lb × ${best.reps}` : best.reps ? ` · ${best.reps} reps` : ''}
        </span>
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
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}

function formatTime(secs) {
  if (!secs) return ''
  const m = Math.floor(secs / 60)
  return `${m}min`
}

function TrashIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  )
}
