import apiService from '@/services/api';
import { useEffect, useState } from 'react';

/** Paridade com `frontend/src/hooks/useApiData.js` */
export function useApiData(agentId: string | null | undefined) {
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        let response: unknown;
        switch (agentId) {
          case 'study-plan':
            response = await apiService.getCurrentStudyPlan();
            break;
          case 'summaries':
            response = await apiService.getRecentSummaries();
            break;
          default:
            response = await apiService.getCurrentStudyPlan();
        }

        setData(response);
      } catch (err: unknown) {
        console.error('Erro ao buscar dados:', err);
        setError(err instanceof Error ? err.message : 'Erro desconhecido');
        setData(getFallbackData(agentId ?? ''));
      } finally {
        setLoading(false);
      }
    };

    if (agentId) {
      fetchData();
    }
  }, [agentId]);

  return { data, loading, error };
}

function getFallbackData(agentId: string): unknown {
  const fallbackData: Record<string, unknown> = {
    'study-plan': {
      title: 'Plano de Estudos Atual',
      status: 'Ativo',
      progress: 65,
      nextTask: 'Revisar capítulo 3 de Matemática',
      upcomingTasks: [
        'Completar exercícios de Álgebra',
        'Estudar Física - Mecânica',
        'Revisar História do Brasil',
      ],
      message:
        'Seu plano de estudos está progredindo bem! Você completou 65% das atividades planejadas. A próxima tarefa é revisar o capítulo 3 de Matemática. Continue assim!',
    },
    summaries: {
      title: 'Resumos Recentes',
      count: 3,
      recent: ['Resumo: Revolução Francesa', 'Resumo: Teorema de Pitágoras', 'Resumo: Estrutura do DNA'],
      message:
        'Você tem 3 resumos recentes disponíveis. Posso ajudar você a criar novos resumos ou revisar os existentes. Que texto gostaria de resumir?',
    },
    'social-media': {
      title: 'Estratégias de Redes Sociais',
      platforms: ['Instagram', 'LinkedIn', 'Twitter'],
      engagement: 'Alto',
      nextPost: 'Dica de estudo: Técnica Pomodoro',
      message:
        'Suas redes sociais estão com bom engajamento! A próxima postagem sugerida é sobre a técnica Pomodoro. Posso ajudar você a criar conteúdo estratégico.',
    },
  };

  return fallbackData[agentId] ?? fallbackData['study-plan'];
}
