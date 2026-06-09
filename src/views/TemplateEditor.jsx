import { useState } from 'react'
import { useApp } from '../App'
import { uid } from '../utils/id'

export default function TemplateEditor() {
  const { viewParam, saveTemplate, navigate } = useApp()
  const [name, setName] = useState(viewParam?.name || '')
  const [exercises, setExercises] = useState(viewParam?.exercises || [])
  const [templateId] = useState(viewParam?.id || uid())

  function addExercise() {
    setExercises(prev => [...prev, { id: uid(), name: '', sets: 3, reps: 10, weight: 0 }])
  }

  function updateExercise(id, field, value) {
    setExercises(prev =>
      prev.map(ex => ex.id === id ? { ...ex, [field]: value } : ex)
    )
  }

  function removeExercise(id) {
    setExercises(prev => prev.filter(ex => ex.id !== id))
  }

  function moveExercise(id, dir) {
    setExercises(prev => {
      const idx = prev.findIndex(ex => ex.id === id)
      const next = [...prev]
      const swap = idx + dir
      if (swap < 0 || swap >= next.length) return prev
      ;[next[idx], next[swap]] = [next[swap], next[idx]]
      return next
    })
  }

  function handleSave() {
    if (!name.trim()) return alert('Give this template a name')
    if (exercises.length === 0) return alert('Add at least one exercise')
    if (exercises.some(e => !e.name.trim())) return alert('All exercises need a name')
    saveTemplate({ id: templateId, name: name.trim(), exercises })
    navigate('templates')
  }

  return (
    <div className="p-4 space-y-5 pb-8">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('templates')}
          className="p-2 text-zinc-400 hover:text-zinc-200 rounded-lg hover:bg-zinc-800 transition-colors"
        >
          <BackIcon />
        </button>
        <h1 className="text-xl font-bold">
          {viewParam?.name ? 'Edit Template' : 'New Template'}
        </h1>
      </div>

      <div>
        <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
          Template Name
        </label>
        <input
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. Push Day, Back & Biceps..."
          className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-4 py-3 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-brand-500 text-base"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
            Exercises ({exercises.length})
          </label>
        </div>

        <div className="space-y-3">
          {exercises.map((ex, idx) => (
            <div key={ex.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={ex.name}
                  onChange={e => updateExercise(ex.id, 'name', e.target.value)}
                  placeholder="Exercise name"
                  className="flex-1 bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-brand-500 text-sm"
                />
                <div className="flex gap-1">
                  <button
                    onClick={() => moveExercise(ex.id, -1)}
                    disabled={idx === 0}
                    className="p-2 text-zinc-600 hover:text-zinc-300 disabled:opacity-30 rounded-lg hover:bg-zinc-800 transition-colors"
                  >
                    <ChevronUpIcon />
                  </button>
                  <button
                    onClick={() => moveExercise(ex.id, 1)}
                    disabled={idx === exercises.length - 1}
                    className="p-2 text-zinc-600 hover:text-zinc-300 disabled:opacity-30 rounded-lg hover:bg-zinc-800 transition-colors"
                  >
                    <ChevronDownIcon />
                  </button>
                  <button
                    onClick={() => removeExercise(ex.id)}
                    className="p-2 text-zinc-600 hover:text-red-400 rounded-lg hover:bg-zinc-800 transition-colors"
                  >
                    <XIcon />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <NumberField label="Sets" value={ex.sets} onChange={v => updateExercise(ex.id, 'sets', v)} min={1} />
                <NumberField label="Reps" value={ex.reps} onChange={v => updateExercise(ex.id, 'reps', v)} min={1} />
                <NumberField label="Weight (lb)" value={ex.weight} onChange={v => updateExercise(ex.id, 'weight', v)} min={0} />
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={addExercise}
          className="mt-3 w-full border-2 border-dashed border-zinc-700 hover:border-brand-500 text-zinc-500 hover:text-brand-400 py-3.5 rounded-2xl text-sm font-medium transition-colors"
        >
          + Add Exercise
        </button>
      </div>

      <button
        onClick={handleSave}
        className="w-full bg-brand-600 hover:bg-brand-500 active:bg-brand-700 text-white py-4 rounded-2xl font-bold text-base transition-colors"
      >
        Save Template
      </button>
    </div>
  )
}

function NumberField({ label, value, onChange, min = 0 }) {
  return (
    <div>
      <label className="block text-xs text-zinc-500 mb-1">{label}</label>
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={e => onChange(Number(e.target.value))}
        min={min}
        className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 text-zinc-100 focus:outline-none focus:border-brand-500 text-sm text-center"
      />
    </div>
  )
}

function BackIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
  )
}
function ChevronUpIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
    </svg>
  )
}
function ChevronDownIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  )
}
function XIcon() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
  )
}
