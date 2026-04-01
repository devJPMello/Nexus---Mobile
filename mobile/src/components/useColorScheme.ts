import { useColorScheme as useColorSchemeCore } from 'react-native';

/** Fallback para 'light' quando o sistema não informa esquema. */
export const useColorScheme = () => {
  return useColorSchemeCore() ?? 'light';
};
