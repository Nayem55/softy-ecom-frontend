import { createContext, useContext, useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import API from '../api/axios'

const SiteSettings = createContext({})
export const useSiteSettings = () => useContext(SiteSettings)

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState({})
  useEffect(() => {
    let active = true
    const refresh = () => API.get('/settings').then(({ data }) => {
      if (active) setSettings(data.settings || {})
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

  return <SiteSettings.Provider value={{ settings, updateBranding }}>
    <Helmet><link rel="icon" href={settings.favicon || '/favicon.svg'} /></Helmet>
    {children}
  </SiteSettings.Provider>
}
