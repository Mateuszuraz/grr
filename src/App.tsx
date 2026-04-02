import { useState, useCallback, useEffect, useRef } from 'react'
import HomeScreen from './components/HomeScreen'
import MenuOverlay, { MenuRoute } from './components/MenuOverlay'
import CaptureScreen from './components/CaptureScreen'
import ProblemsScreen from './components/ProblemsScreen'
import ProblemDetail from './components/ProblemDetail'
import ActionsScreen from './components/ActionsScreen'
import PatternsScreen from './components/PatternsScreen'
import WeeklyReview from './components/WeeklyReview'
import Onboarding from './components/Onboarding'
import SplashScreen from './components/SplashScreen'
import Tutorial from './components/Tutorial'
import { useGrrStore, GrrProblem } from './hooks/useGrrStore'
import { useVoiceCapture } from './hooks/useVoiceCapture'
import { requestNotificationPermission, scheduleReminder } from './lib/notifications'
import { useProfile } from './hooks/useProfile'
import ProfileScreen from './components/ProfileScreen'

type Route =
  | { name: 'home' }
  | { name: 'capture' }
  | { name: 'problems' }
  | { name: 'detail'; problem: GrrProblem }
  | { name: 'actions' }
  | { name: 'patterns' }
  | { name: 'weekly' }
  | { name: 'profile' }

export default function App() {
  const [route, setRoute] = useState<Route>({ name: 'home' })
  const [prevRoute, setPrevRoute] = useState<Route | null>(null)
  const [animating, setAnimating] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [showSplash, setShowSplash] = useState(true)
  const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem('grr_onboarded'))
  const [showTutorial, setShowTutorial] = useState(false)
  const { problems, addProblem, updateProblem, deleteProblem, toggleAction, stats } = useGrrStore()
  const { profile, updateProfile } = useProfile()
  const animTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const navigate = useCallback((newRoute: Route) => {
    if (animating) return
    setPrevRoute(route)
    setRoute(newRoute)
    setAnimating(true)
    animTimer.current = setTimeout(() => setAnimating(false), 320)
  }, [animating, route])

  const goBack = useCallback(() => navigate({ name: 'home' }), [navigate])

  const handleCapture = useCallback((text: string) => {
    const p = addProblem(text)
    navigate({ name: 'detail', problem: p })
  }, [addProblem, navigate])

  const { status, start, stop } = useVoiceCapture(handleCapture)

  const finishOnboarding = useCallback(async () => {
    localStorage.setItem('grr_onboarded', '1')
    setShowOnboarding(false)
    setShowTutorial(true)
    const granted = await requestNotificationPermission()
    if (granted) scheduleReminder(stats.active)
  }, [stats.active])

  useEffect(() => {
    if (!showOnboarding && Notification.permission === 'granted') {
      scheduleReminder(stats.active)
    }
  }, [stats.active, showOnboarding])

  const handleMenuNav = (r: MenuRoute) => {
    if (r === 'home') navigate({ name: 'home' })
    else if (r === 'capture') navigate({ name: 'capture' })
    else if (r === 'problems') navigate({ name: 'problems' })
    else if (r === 'actions') navigate({ name: 'actions' })
    else if (r === 'patterns') navigate({ name: 'patterns' })
    else if (r === 'weekly') navigate({ name: 'weekly' })
    else if (r === 'profile') navigate({ name: 'profile' })
    else if (r === 'tutorial') setShowTutorial(true)
  }

  const resolvedRoute: Route = route.name === 'detail'
    ? { name: 'detail', problem: problems.find(p => p.id === route.problem.id) || route.problem }
    : route

  return (
    <div style={{ position: 'relative', height: '100dvh', overflow: 'hidden', background: '#000' }}>
      {showSplash && <SplashScreen onDone={() => setShowSplash(false)} />}
      {!showSplash && showOnboarding && <Onboarding onDone={finishOnboarding} />}
      {!showSplash && !showOnboarding && showTutorial && (
        <Tutorial onDone={() => setShowTutorial(false)} />
      )}

      <AnimScreen active={resolvedRoute.name === 'home'} animating={animating}>
        <HomeScreen
          totalActive={stats.active}
          lastTitle={problems[0]?.title}
          onCapture={() => navigate({ name: 'capture' })}
          onMenu={() => setMenuOpen(true)}
          profile={profile}
        />
      </AnimScreen>

      <AnimScreen active={resolvedRoute.name === 'capture'} animating={animating}>
        <CaptureScreen
          voiceStatus={status}
          onVoiceStart={start}
          onVoiceStop={stop}
          onSubmit={handleCapture}
          onBack={goBack}
        />
      </AnimScreen>

      <AnimScreen active={resolvedRoute.name === 'problems'} animating={animating}>
        <ProblemsScreen
          problems={problems}
          onSelect={p => navigate({ name: 'detail', problem: p })}
          onBack={goBack}
        />
      </AnimScreen>

      <AnimScreen active={resolvedRoute.name === 'detail'} animating={animating}>
        {resolvedRoute.name === 'detail' && (
          <ProblemDetail
            problem={resolvedRoute.problem}
            onUpdate={patch => updateProblem(resolvedRoute.problem.id, patch)}
            onToggleAction={actionId => toggleAction(resolvedRoute.problem.id, actionId)}
            onDelete={() => { deleteProblem(resolvedRoute.problem.id); navigate({ name: 'problems' }) }}
            onBack={() => navigate({ name: 'problems' })}
          />
        )}
      </AnimScreen>

      <AnimScreen active={resolvedRoute.name === 'actions'} animating={animating}>
        <ActionsScreen
          problems={problems}
          onSelectProblem={p => navigate({ name: 'detail', problem: p })}
          onToggle={toggleAction}
          onBack={goBack}
        />
      </AnimScreen>

      <AnimScreen active={resolvedRoute.name === 'patterns'} animating={animating}>
        <PatternsScreen problems={problems} onBack={goBack} />
      </AnimScreen>

      <AnimScreen active={resolvedRoute.name === 'weekly'} animating={animating}>
        <WeeklyReview problems={problems} onBack={goBack} />
      </AnimScreen>

      <AnimScreen active={resolvedRoute.name === 'profile'} animating={animating}>
        <ProfileScreen profile={profile} onUpdate={updateProfile} onBack={goBack} />
      </AnimScreen>

      <MenuOverlay
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onNavigate={handleMenuNav}
        stats={stats}
        profile={profile}
      />

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
      `}</style>
    </div>
  )
}

function AnimScreen({ active, animating, children }: {
  active: boolean
  animating: boolean
  children: React.ReactNode
}) {
  return (
    <div style={{
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      background: '#000',
      opacity: active ? 1 : 0,
      pointerEvents: active ? 'auto' : 'none',
      transform: active ? 'translateX(0)' : 'translateX(6%)',
      transition: active
        ? 'opacity 0.28s ease, transform 0.28s cubic-bezier(0.4,0,0.2,1)'
        : 'none',
      zIndex: active ? 1 : 0,
    }}>
      {children}
    </div>
  )
}
