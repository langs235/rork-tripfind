import React, { createContext, useContext } from 'react';
import { useAppSettings } from '@/contexts/AppSettingsContext';
import { darkTheme, lightTheme, Theme } from '@/lib/theme';

interface ThemeContextValue {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: darkTheme,
  isDark: true,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { isDarkMode, toggleTheme } = useAppSettings();
  return (
    <ThemeContext.Provider value={{
      theme: isDarkMode ? darkTheme : lightTheme,
      isDark: isDarkMode,
      toggleTheme,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
