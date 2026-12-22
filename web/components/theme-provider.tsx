"use client"

import * as React from "react"

type Theme = "dark" | "light"

type ThemeContextValue = {
  theme: Theme
  resolvedTheme: Theme
  setTheme: (theme: Theme) => void
}

const ThemeContext = React.createContext<ThemeContextValue | undefined>(undefined)

const STORAGE_KEY = "theme"
const THEME_EVENT = "doommart-theme-change"

function getStoredTheme(defaultTheme: Theme): Theme {
  if (typeof window === "undefined") return defaultTheme
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === "light" || stored === "dark") return stored
  } catch {
    // Ignore storage access errors and fall back to the default theme.
  }
  return defaultTheme
}

function subscribeTheme(callback: () => void) {
  const handler = () => callback()
  window.addEventListener("storage", handler)
  window.addEventListener(THEME_EVENT, handler)
  return () => {
    window.removeEventListener("storage", handler)
    window.removeEventListener(THEME_EVENT, handler)
  }
}

function applyTheme(theme: Theme, disableTransitionOnChange: boolean) {
  const root = document.documentElement
  let style: HTMLStyleElement | null = null

  if (disableTransitionOnChange) {
    style = document.createElement("style")
    style.appendChild(
      document.createTextNode(
        "*,*::before,*::after{-webkit-transition:none!important;-moz-transition:none!important;-o-transition:none!important;-ms-transition:none!important;transition:none!important}"
      )
    )
    document.head.appendChild(style)
  }

  root.classList.toggle("dark", theme === "dark")
  root.classList.toggle("light", theme === "light")
  root.style.colorScheme = theme

  if (style) {
    window.getComputedStyle(document.body)
    setTimeout(() => {
      style?.parentNode?.removeChild(style)
    }, 1)
  }
}

function ThemeProvider({
  children,
  defaultTheme = "dark",
  disableTransitionOnChange = false,
}: {
  children: React.ReactNode
  attribute?: string
  defaultTheme?: Theme
  disableTransitionOnChange?: boolean
  enableSystem?: boolean
  storageKey?: string
}) {
  const theme = React.useSyncExternalStore(
    subscribeTheme,
    () => getStoredTheme(defaultTheme),
    () => defaultTheme
  )

  // Keep DOM in sync with the active theme (and on first client mount).
  React.useEffect(() => {
    applyTheme(theme, false)
  }, [theme])

  const setTheme = React.useCallback(
    (nextTheme: Theme) => {
      try {
        window.localStorage.setItem(STORAGE_KEY, nextTheme)
      } catch {
        // Ignore storage access errors; theme still applies for this session.
      }
      applyTheme(nextTheme, disableTransitionOnChange)
      window.dispatchEvent(new Event(THEME_EVENT))
    },
    [disableTransitionOnChange]
  )

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      theme,
      resolvedTheme: theme,
      setTheme,
    }),
    [theme, setTheme]
  )

  return (
    <ThemeContext.Provider value={value}>
      <ThemeHotkey />
      {children}
    </ThemeContext.Provider>
  )
}

function useTheme() {
  const context = React.useContext(ThemeContext)
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}

function isTypingTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) {
    return false
  }

  return (
    target.isContentEditable ||
    target.tagName === "INPUT" ||
    target.tagName === "TEXTAREA" ||
    target.tagName === "SELECT"
  )
}

function ThemeHotkey() {
  const { resolvedTheme, setTheme } = useTheme()

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat) {
        return
      }

      if (event.metaKey || event.ctrlKey || event.altKey) {
        return
      }

      const key = typeof event.key === "string" ? event.key.toLowerCase() : ""
      if (key !== "d") {
        return
      }

      if (isTypingTarget(event.target)) {
        return
      }

      setTheme(resolvedTheme === "dark" ? "light" : "dark")
    }

    window.addEventListener("keydown", onKeyDown)

    return () => {
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [resolvedTheme, setTheme])

  return null
}

export { ThemeProvider, useTheme }
