import type { ImageSourcePropType } from 'react-native';

import type { FrontendAgentId } from '@/constants/agentTypes';

/**
 * Ícones do web (`frontend/src/assets/images/*.png`) espelhados em `mobile/assets/images/`.
 * PNG recomendado no mobile (sem dependência de SVG).
 *
 * - geral: escreva — conversa / composição
 * - study-plan: mapeamento-da-mente — planejamento / mapa mental
 * - summaries: contrato — documento / texto estruturado (resumos)
 */
export const HOME_AGENT_ICONS: Record<FrontendAgentId, ImageSourcePropType> = {
  geral: require('../../assets/images/escreva.png'),
  'study-plan': require('../../assets/images/mapeamento-da-mente.png'),
  summaries: require('../../assets/images/contrato.png'),
};
