import { useState, useEffect } from 'react'
import { useApp } from '../App'
import { uid } from '../utils/id'
import { getLastExerciseData, progressIndicator, bestSet } from '../utils/progress'

export default function WorkoutSession() {
  const { viewParam: template, currentUser, workouts, saveWorkout, navigate } = useApp()

  const [startTime] = useState(() => new Date().toISOString())
  const [exercises, setExercises] = useState(() =>
    (template?.exercises || []).map(ex => {
      const lastSets = getLastExerciseData(workouts, currentUser.id, ex.name)
      const lastBest = bestSet(lastSets)
      return {
        id: ex.id,
        name: ex.name,
        lastSets,
        sets: Array.from({ length: ex.sets }, (_, i) => ({
          id: uid(),
          weight: lastBest?.weight ?? ex.weight ?? 0,
          reps: lastBest?.reps ?? ex.reps ?? 0,
          done: false,
        })),
      }
    })
  )
  const [activeExIdx, setActiveExIdx] = useState(0)
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setElapsed(s => s + 1), 1000)
    return () => clearInterval(t)
  }, [])

  function updateSet(exIdx, setIdx, field, value) {
    setExercises(prev => {
      const next = prev.map((ex, ei) => {
        if (ei !== exIdx) return ex
        return {
          ...ex,
          sets: ex.sets.map((s, si) =>
            si !== setIdx ? s : { ...s, [field]: Number(value) }
          ),
        }
      })
      return next
    })
  }

  function toggleSetDone(exIdx, setIdx) {
    setExercises(prev =>
      prev.map((ex, ei) => {
        if (ei !== exIdx) return ex
        return {
          ...ex,
          sets: ex.sets.map((s, si) =>
            si !== setIdx ? s : { ...s, done: !s.done }
          ),
        }
      })
    )
  }

  function addSet(exIdx) {
    setExercises(prev =>
      prev.map((ex, ei) => {
        if (ei !== exIdx) return ex
        const last = ex.sets[ex.sets.length - 1]
        return {
          ...ex,
          sets: [...ex.sets, { id: uid(), weight: last?.weight || 0, reps: last?.reps || 0, done: false }],
        }
      })
    )
  }

  function removeSet(exIdx, setIdx) {
    setExercises(prev =>
      prev.map((ex, ei) => {
        if (ei !== exIdx) return ex
        if (ex.sets.length <= 1) return ex
        return { ...ex, sets: ex.sets.filter((_, si) => si !== setIdx) }
      })
    )
  }

  function handleFinish() {
    const completedExercises = exercises.map(ex => ({
      name: ex.name,
      sets: ex.sets.filter(s => s.done).map(s => ({ weight: s.weight, reps: s.reps })),
    })).filter(ex => ex.sets.length > 0)

    if (completedExercises.length === 0) {
      if (!confirm('No sets marked as done. Finish anyway?')) return
    }

    saveWorkout({
      userId: currentUser.id,
      templateId: template?.id,
      templateName: template?.name || 'Custom',
      date: startTime,
      duration: elapsed,
      exercises: completedExercises,
    })
    navigate('history')
  }

  const totalDone = exercises.reduce((sum, ex) => sum + ex.sets.filter(s => s.done).length, 0)
  const totalSets = exercises.reduce((sum, ex) => sum + ex.sets.length, 0)

  return (
    <div className="flex flex-col min-h-screen bg-zinc-950">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-zinc-950/95 backdrop-blur border-b border-zinc-800 px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-bold text-zinc-100">{template?.name}</div>
            <div className="text-xs text-zinc-500 mt-0.5">
              {formatTime(elapsed)} · {totalDone}/{totalSets} sets done
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => {
                if (confirm('Discard this workout?')) navigate('dashboard')
              }}
              className="text-zinc-500 hover:text-zinc-300 px-3 py-2 rounded-lg text-sm"
            >
              Discard
            </button>
            <button
              onClick={handleFinish}
              className="bg-brand-600 hover:bg-brand-500 active:bg-brand-700 text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors"
            >
              Finish
            </button>
          </div>
        </div>
        {/* Progress bar */}
        <div className="mt-2 h-1 bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-500 transition-all duration-300"
            style={{ width: totalSets > 0 ? `${(totalDone / totalSets) * 100}%` : '0%' }}
          />
        </div>
      </div>

      {/* Exercise Tabs */}
      <div className="flex gap-2 px-4 py-3 overflow-x-auto scrollbar-none border-b border-zinc-900">
        {exercises.map((ex, idx) => {
          const allDone = ex.sets.every(s => s.done)
          const someDone = ex.sets.some(s => s.done)
          return (
            <button
              key={ex.id}
              onClick={() => setActiveExIdx(idx)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                idx === activeExIdx
                  ? 'bg-brand-600 text-white'
                  : allDone
                  ? 'bg-green-900/50 text-green-400 border border-green-800'
                  : someDone
                  ? 'bg-zinc-800 text-zinc-300'
                  : 'bg-zinc-900 text-zinc-500'
              }`}
            >
              {allDone && '✓ '}{ex.name}
            </button>
          )
        })}
      </div>

      {/* Active Exercise */}
      <div className="flex-1 p-4">
        {exercises[activeExIdx] && (
          <ExerciseLogger
            exercise={exercises[activeExIdx]}
            exIdx={activeExIdx}
            onUpdateSet={updateSet}
            onToggleDone={toggleSetDone}
            onAddSet={addSet}
            onRemoveSet={removeSet}
            onNext={() => setActiveExIdx(i => Math.min(i + 1, exercises.length - 1))}
            isLast={activeExIdx === exercises.length - 1}
          />
        )}
      </div>
    </div>
  )
}

function ExerciseLogger({ exercise, exIdx, onUpdateSet, onToggleDone, onAddSet, onRemoveSet, onNext, isLast }) {
  const doneSets = exercise.sets.filter(s => s.done)
  const indicator = progressIndicator(doneSets, exercise.lastSets)
  const lastBest = bestSet(exercise.lastSets)

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-zinc-100">{exercise.name}</h2>
          {lastBest && (
            <div className={`flex items-center gap-1.5 text-sm mt-1 ${
              indicator === 'up' ? 'text-green-400' :
              indicator === 'down' ? 'text-red-400' :
              'text-zinc-500'
            }`}>
              {indicator === 'up' && <span>↑</span>}
              {indicator === 'down' && <span>↓</span>}
              {indicator === 'same' && <span>→</span>}
              <span>
                Last: {lastBest.weight > 0 ? `${lastBest.weight}lb × ` : ''}{lastBest.reps} reps
              </span>
              {indicator === 'down' && (
                <span className="text-xs bg-red-900/50 text-red-400 border border-red-800 px-1.5 py-0.5 rounded-md ml-1">
                  Beat it!
                </span>
              )}
            </div>
          )}
          {!lastBest && (
            <div className="text-xs text-zinc-600 mt-1">First time logging this exercise</div>
          )}
        </div>
        {indicator === 'up' && (
          <span className="text-green-400 bg-green-900/30 border border-green-800 px-2 py-1 rounded-lg text-xs font-semibold">
            PR 🔥
          </span>
        )}
      </div>

      {/* Set headers */}
      <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-zinc-600 uppercase tracking-wider px-1">
        <div className="col-span-1">Set</div>
        <div className="col-span-4 text-center">Weight (lb)</div>
        <div className="col-span-4 text-center">Reps</div>
        <div className="col-span-2 text-center">Done</div>
        <div className="col-span-1"></div>
      </div>

      <div className="space-y-2">
        {exercise.sets.map((set, setIdx) => (
          <div
            key={set.id}
            className={`grid grid-cols-12 gap-2 items-center rounded-xl px-1 py-1 transition-colors ${
              set.done ? 'opacity-70' : ''
            }`}
          >
            <div className="col-span-1 text-sm font-bold text-zinc-500 text-center">
              {setIdx + 1}
            </div>
            <div className="col-span-4">
              <input
                type="number"
                inputMode="decimal"
                value={set.weight}
                onChange={e => onUpdateSet(exIdx, setIdx, 'weight', e.target.value)}
                disabled={set.done}
                className={`w-full text-center text-lg font-bold rounded-xl py-3 border focus:outline-none focus:border-brand-500 transition-colors ${
                  set.done
                    ? 'bg-zinc-800/50 border-zinc-800 text-zinc-500'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-100'
                }`}
              />
            </div>
            <div className="col-span-4">
              <input
                type="number"
                inputMode="numeric"
                value={set.reps}
                onChange={e => onUpdateSet(exIdx, setIdx, 'reps', e.target.value)}
                disabled={set.done}
                className={`w-full text-center text-lg font-bold rounded-xl py-3 border focus:outline-none focus:border-brand-500 transition-colors ${
                  set.done
                    ? 'bg-zinc-800/50 border-zinc-800 text-zinc-500'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-100'
                }`}
              />
            </div>
            <div className="col-span-2 flex justify-center">
              <button
                onClick={() => onToggleDone(exIdx, setIdx)}
                className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg font-bold border-2 transition-all ${
                  set.done
                    ? 'bg-green-600 border-green-500 text-white'
                    : 'border-zinc-700 text-zinc-600 hover:border-green-600 hover:text-green-500'
                }`}
              >
                {set.done ? '✓' : '○'}
              </button>
            </div>
            <div className="col-span-1 flex justify-center">
              <button
                onClick={() => onRemoveSet(exIdx, setIdx)}
                className="w-7 h-7 flex items-center justify-center text-zinc-700 hover:text-red-400 transition-colors"
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={() => onAddSet(exIdx)}
          className="flex-1 border border-zinc-700 hover:border-zinc-500 text-zinc-400 hover:text-zinc-200 py-3 rounded-xl text-sm font-medium transition-colors"
        >
          + Add Set
        </button>
        {!isLast && (
          <button
            onClick={onNext}
            className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 py-3 rounded-xl text-sm font-semibold transition-colors"
          >
            Next Exercise →
          </button>
        )}
      </div>
    </div>
  )
}

function formatTime(secs) {
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${m}:${String(s).padStart(2, '0')}`
}
