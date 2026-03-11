export interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  error: string;
  success: string;
  warning: string;
}

export const themes: Record<string, ThemeColors> = {
  green: {
    primary: '#2E7D32',
    primaryLight: '#4CAF50',
    primaryDark: '#1B5E20',
    secondary: '#8BC34A',
    background: '#F5F5F5',
    surface: '#FFFFFF',
    text: '#212121',
    textSecondary: '#757575',
    border: '#E0E0E0',
    error: '#D32F2F',
    success: '#388E3C',
    warning: '#F57C00'
  },
  blue: {
    primary: '#1565C0',
    primaryLight: '#42A5F5',
    primaryDark: '#0D47A1',
    secondary: '#29B6F6',
    background: '#F5F5F5',
    surface: '#FFFFFF',
    text: '#212121',
    textSecondary: '#757575',
    border: '#E0E0E0',
    error: '#D32F2F',
    success: '#388E3C',
    warning: '#F57C00'
  },
  brown: {
    primary: '#5D4037',
    primaryLight: '#8D6E63',
    primaryDark: '#3E2723',
    secondary: '#A1887F',
    background: '#EFEBE9',
    surface: '#FFFFFF',
    text: '#212121',
    textSecondary: '#757575',
    border: '#D7CCC8',
    error: '#D32F2F',
    success: '#388E3C',
    warning: '#F57C00'
  },
  orange: {
    primary: '#E65100',
    primaryLight: '#FF9800',
    primaryDark: '#BF360C',
    secondary: '#FFB74D',
    background: '#FFF3E0',
    surface: '#FFFFFF',
    text: '#212121',
    textSecondary: '#757575',
    border: '#FFE0B2',
    error: '#D32F2F',
    success: '#388E3C',
    warning: '#F57C00'
  },
  purple: {
    primary: '#6A1B9A',
    primaryLight: '#9C27B0',
    primaryDark: '#4A148C',
    secondary: '#CE93D8',
    background: '#F3E5F5',
    surface: '#FFFFFF',
    text: '#212121',
    textSecondary: '#757575',
    border: '#E1BEE7',
    error: '#D32F2F',
    success: '#388E3C',
    warning: '#F57C00'
  },
  red: {
    primary: '#C62828',
    primaryLight: '#EF5350',
    primaryDark: '#B71C1C',
    secondary: '#EF9A9A',
    background: '#FFEBEE',
    surface: '#FFFFFF',
    text: '#212121',
    textSecondary: '#757575',
    border: '#FFCDD2',
    error: '#D32F2F',
    success: '#388E3C',
    warning: '#F57C00'
  },
  teal: {
    primary: '#00796B',
    primaryLight: '#26A69A',
    primaryDark: '#004D40',
    secondary: '#80CBC4',
    background: '#E0F2F1',
    surface: '#FFFFFF',
    text: '#212121',
    textSecondary: '#757575',
    border: '#B2DFDB',
    error: '#D32F2F',
    success: '#388E3C',
    warning: '#F57C00'
  },
  dark: {
    primary: '#424242',
    primaryLight: '#616161',
    primaryDark: '#212121',
    secondary: '#9E9E9E',
    background: '#303030',
    surface: '#424242',
    text: '#FFFFFF',
    textSecondary: '#BDBDBD',
    border: '#616161',
    error: '#EF5350',
    success: '#66BB6A',
    warning: '#FFA726'
  }
};

export const themeNames: Record<string, string> = {
  green: 'Verde Agricolo',
  blue: 'Blu',
  brown: 'Marrone Terra',
  orange: 'Arancione',
  purple: 'Viola',
  red: 'Rosso',
  teal: 'Verde Acqua',
  dark: 'Scuro'
};
