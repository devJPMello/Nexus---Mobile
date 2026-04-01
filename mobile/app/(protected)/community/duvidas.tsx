import { CommunityShell } from './_CommunityShell';

export default function CommunityDuvidasScreen() {
  return (
    <CommunityShell
      title="Comunidade — Dúvidas"
      lead="Canal dedicado a perguntas e respostas entre pares: dúvidas sobre a plataforma, estudos ou uso dos agentes."
      bullets={[
        'Antes de perguntar, veja se a mesma dúvida já foi respondida no histórico do grupo.',
        'Para questões técnicas urgentes, o suporte oficial da Nexus continua a ser o canal indicado pela equipa.',
        'Evite partilhar dados pessoais ou credenciais em qualquer fórum público.',
      ]}
      footnote="Para conversas com a IA, use os agentes no ecrã inicial (chat geral, plano de estudos ou resumos)."
    />
  );
}
