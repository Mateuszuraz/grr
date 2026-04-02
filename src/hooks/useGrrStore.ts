import { useState, useCallback } from 'react'

export interface GrrAction {
  id: string
  text: string
  done: boolean
}

export type GrrStatus = 'raw' | 'deconstructed' | 'actioned' | 'closed'

export const GRR_TAGS = ['praca', 'dom', 'relacje', 'zdrowie', 'finanse', 'inne'] as const
export type GrrTag = typeof GRR_TAGS[number]

export interface GrrProblem {
  id: string
  title: string
  timestamp: number
  status: GrrStatus
  tag?: GrrTag
  // Dekonstrukcja
  rootCause?: string
  whys?: string[]
  context?: string
  // Akcje
  actions?: GrrAction[]
  // Wnioski
  insight?: string
  closedAt?: number
}

const KEY = 'grr_v2'

function load(): GrrProblem[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] }
}
function persist(data: GrrProblem[]) {
  localStorage.setItem(KEY, JSON.stringify(data))
}

export function useGrrStore() {
  const [problems, setProblems] = useState<GrrProblem[]>(load)

  const update = useCallback((fn: (prev: GrrProblem[]) => GrrProblem[]) => {
    setProblems(prev => { const next = fn(prev); persist(next); return next })
  }, [])

  const addProblem = useCallback((title: string): GrrProblem => {
    const p: GrrProblem = {
      id: crypto.randomUUID(),
      title,
      timestamp: Date.now(),
      status: 'raw',
    }
    update(prev => [p, ...prev])
    return p
  }, [update])

  const updateProblem = useCallback((id: string, patch: Partial<GrrProblem>) => {
    update(prev => prev.map(p => p.id === id ? { ...p, ...patch } : p))
  }, [update])

  const deleteProblem = useCallback((id: string) => {
    update(prev => prev.filter(p => p.id !== id))
  }, [update])

  const toggleAction = useCallback((problemId: string, actionId: string) => {
    update(prev => prev.map(p => {
      if (p.id !== problemId) return p
      return {
        ...p,
        actions: p.actions?.map(a => a.id === actionId ? { ...a, done: !a.done } : a)
      }
    }))
  }, [update])

  const stats = {
    total: problems.length,
    active: problems.filter(p => p.status !== 'closed').length,
    closed: problems.filter(p => p.status === 'closed').length,
    actions: problems.flatMap(p => p.actions || []),
    pendingActions: problems.flatMap(p => p.actions || []).filter(a => !a.done).length,
  }

  return { problems, addProblem, updateProblem, deleteProblem, toggleAction, stats }
}
