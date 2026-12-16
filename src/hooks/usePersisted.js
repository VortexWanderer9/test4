import { useEffect, useState } from 'react'

export function usePersisted(key, fallback) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key)
      return stored === null ? fallback : JSON.parse(stored)
    } catch {
      return fallback
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.warn(`Could not persist ${key}`, error)
    }
  }, [key, value])

  return [value, setValue]
}
