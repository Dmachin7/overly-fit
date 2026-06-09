// Returns the last logged data for a specific exercise for a user, excluding current workout
export function getLastExerciseData(workouts, userId, exerciseName) {
  const userWorkouts = workouts
    .filter(w => w.userId === userId)
    .sort((a, b) => new Date(b.date) - new Date(a.date))

  for (const workout of userWorkouts) {
    const ex = workout.exercises.find(e => e.name === exerciseName)
    if (ex && ex.sets.length > 0) {
      return ex.sets
    }
  }
  return null
}

// Get the best set (highest volume = weight * reps) from a set list
export function bestSet(sets) {
  if (!sets || sets.length === 0) return null
  return sets.reduce((best, s) => {
    const vol = (s.weight || 0) * (s.reps || 0)
    const bestVol = (best.weight || 0) * (best.reps || 0)
    return vol > bestVol ? s : best
  }, sets[0])
}

// Compare current best set vs previous best set
// Returns 'up' | 'down' | 'same' | null
export function progressIndicator(currentSets, prevSets) {
  if (!prevSets || prevSets.length === 0) return null
  if (!currentSets || currentSets.length === 0) return null

  const cur = bestSet(currentSets)
  const prev = bestSet(prevSets)
  if (!cur || !prev) return null

  const curVol = (cur.weight || 0) * (cur.reps || 0)
  const prevVol = (prev.weight || 0) * (prev.reps || 0)

  if (curVol > prevVol) return 'up'
  if (curVol < prevVol) return 'down'
  return 'same'
}

// Get last N workouts for a user that contain a given exercise
export function getExerciseHistory(workouts, userId, exerciseName, n = 5) {
  return workouts
    .filter(w => w.userId === userId && w.exercises.some(e => e.name === exerciseName))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(-n)
    .map(w => ({
      date: w.date,
      sets: w.exercises.find(e => e.name === exerciseName)?.sets || [],
    }))
}
