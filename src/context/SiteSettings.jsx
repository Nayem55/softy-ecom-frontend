import { createContext, useContext, useEffect, useState } from 'react'
import API from '../api/axios'

const SiteSettings = createContext({})
export const useSiteSettings = () => useContext(SiteSettings)

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(null)
  useEffect(() => {
    if (!settings) return
    const icon = document.getElementById('site-favicon')
    if (icon) icon.href = settings.favicon?.trim() || '/favicon.svg'
  }, [settings])

  useEffect(() => {
    let active = true
    const refresh = () => API.get('/settings').then(({ data }) => {
      if (active && data.settings) setSettings(data.settings)
    }).catch(() => {})
    const onStorage = event => {
      if (event.key === 'softyy-settings-updated') refresh()
    }
    refresh()
    window.addEventListener('storage', onStorage)
    return () => {
      active = false
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  function updateBranding({ logo, favicon }) {
    setSettings(current => ({ ...current, logo, favicon }))
    try { localStorage.setItem('softyy-settings-updated', String(Date.now())) } catch { /* Storage disabled */ }
  }

  return <SiteSettings.Provider value={{ settings: settings || {}, updateBranding }}>
    {children}
  </SiteSettings.Provider>
}
