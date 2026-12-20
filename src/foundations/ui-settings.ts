import { createContext, useContext } from 'react'

export type UiSettings = {
  density: 'compact' | 'comfortable'
  currency: string
  motion: 'subtle' | 'none'
}
export const UiSettingsContext = createContext<UiSettings>({
  density: 'comfortable',
  currency: 'EUR',
  motion: 'subtle',
})
export function useUiSettings() {
  return useContext(UiSettingsContext)
}
