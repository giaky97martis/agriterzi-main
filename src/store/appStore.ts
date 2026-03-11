import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { themes, ThemeColors } from '../config/colors';
import { translations, Language } from '../config/i18n';

interface AppState {
  theme: string;
  language: Language;
  colors: ThemeColors;
  t: (key: string) => string;
  setTheme: (theme: string) => void;
  setLanguage: (lang: Language) => void;
  loadSettings: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  theme: 'green',
  language: 'it',
  colors: themes.green,
  
  t: (key: string) => {
    const lang = get().language;
    return translations[lang]?.[key] || translations.it[key] || key;
  },
  
  setTheme: async (theme: string) => {
    set({ theme, colors: themes[theme] || themes.green });
    await AsyncStorage.setItem('app_theme', theme);
  },
  
  setLanguage: async (lang: Language) => {
    set({ language: lang });
    await AsyncStorage.setItem('app_language', lang);
  },
  
  loadSettings: async () => {
    try {
      const [theme, lang] = await Promise.all([
        AsyncStorage.getItem('app_theme'),
        AsyncStorage.getItem('app_language')
      ]);
      if (theme && themes[theme]) {
        set({ theme, colors: themes[theme] });
      }
      if (lang && translations[lang as Language]) {
        set({ language: lang as Language });
      }
    } catch (e) {
      console.error('Failed to load settings', e);
    }
  }
}));
