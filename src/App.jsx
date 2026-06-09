import { createContext, useContext, useState } from 'react'
import { useLocalStorage } from './hooks/useLocalStorage'
import { uid } from './utils/id'

import UserSwitcher from './components/UserSwitcher'
import BottomNav from './components/BottomNav'
import Dashboard from './views/Dashboard'
import Templates from './views/Templates'
import TemplateEditor from './views/TemplateEditor'
import LogWorkout from './views/LogWorkout'
import WorkoutSession from './views/WorkoutSession'
import History from './views/History'
import WorkoutDetail from './views/WorkoutDetail'

export const AppContext = createContext(null)
export const useApp = () => useContext(AppContext)

const USERS = [
  { id: 'me', label: 'Me' },
  { id: 'wife', label: 'Wife' },
]

const DEFAULT_TEMPLATES = [
  {
    id: uid(),
    name: 'Push Day',
    exercises: [
      { id: uid(), name: 'Bench Press', sets: 4, reps: 8, weight: 135 },
      { id: uid(), name: 'Overhead Press', sets: 3, reps: 10, weight: 75 },
      { id: uid(), name: 'Incline Dumbbell Press', sets: 3, reps: 10, weight: 40 },
      { id: uid(), name: 'Lateral Raises', sets: 3, reps: 15, weight: 15 },
      { id: uid(), name: 'Tricep Pushdowns', sets: 3, reps: 12, weight: 50 },
    ],
  },
  {
    id: uid(),
    name: 'Pull Day',
    exercises: [
      { id: uid(), name: 'Pull-ups', sets: 4, reps: 8, weight: 0 },
      { id: uid(), name: 'Barbell Row', sets: 4, reps: 8, weight: 135 },
      { id: uid(), name: 'Lat Pulldown', sets: 3, reps: 10, weight: 100 },
      { id: uid(), name: 'Cable Row', sets: 3, reps: 12, weight: 80 },
      { id: uid(), name: 'Dumbbell Curl', sets: 3, reps: 12, weight: 30 },
    ],
  },
  {
    id: uid(),
    name: 'Leg Day',
    exercises: [
      { id: uid(), name: 'Squat', sets: 4, reps: 8, weight: 185 },
      { id: uid(), name: 'Romanian Deadlift', sets: 3, reps: 10, weight: 135 },
      { id: uid(), name: 'Leg Press', sets: 3, reps: 12, weight: 270 },
      { id: uid(), name: 'Leg Curl', sets: 3, reps: 12, weight: 80 },
      { id: uid(), name: 'Calf Raises', sets: 4, reps: 15, weight: 90 },
    ],
  },
]

export default function App() {
  const [currentUserId, setCurrentUserId] = useLocalStorage('ovfit_user', 'me')
  const [templates, setTemplates] = useLocalStorage('ovfit_templates', DEFAULT_TEMPLATES)
  const [workouts, setWorkouts] = useLocalStorage('ovfit_workouts', [])

  const [view, setView] = useState('dashboard')
  const [viewParam, setViewParam] = useState(null)

  const currentUser = USERS.find(u => u.id === currentUserId) || USERS[0]

  function navigate(newView, param = null) {
    setView(newView)
    setViewParam(param)
    window.scrollTo(0, 0)
  }

  function saveTemplate(template) {
    setTemplates(prev => {
      const idx = prev.findIndex(t => t.id === template.id)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = template
        return next
      }
      return [...prev, template]
    })
  }

  function deleteTemplate(id) {
    setTemplates(prev => prev.filter(t => t.id !== id))
  }

  function saveWorkout(workout) {
    setWorkouts(prev => [...prev, { ...workout, id: uid() }])
  }

  function deleteWorkout(id) {
    setWorkouts(prev => prev.filter(w => w.id !== id))
  }

  const ctx = {
    users: USERS,
    currentUser,
    setCurrentUserId,
    templates,
    saveTemplate,
    deleteTemplate,
    workouts,
    saveWorkout,
    deleteWorkout,
    navigate,
    viewParam,
  }

  const isSession = view === 'workout-session'

  return (
    <AppContext.Provider value={ctx}>
      <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col max-w-lg mx-auto">
        {!isSession && <UserSwitcher />}
        <main className={`flex-1 overflow-y-auto ${isSession ? '' : 'pb-20'}`}>
          {view === 'dashboard' && <Dashboard />}
          {view === 'templates' && <Templates />}
          {view === 'template-editor' && <TemplateEditor />}
          {view === 'log-workout' && <LogWorkout />}
          {view === 'workout-session' && <WorkoutSession />}
          {view === 'history' && <History />}
          {view === 'workout-detail' && <WorkoutDetail />}
        </main>
        {!isSession && <BottomNav current={view} navigate={navigate} />}
      </div>
    </AppContext.Provider>
  )
}
