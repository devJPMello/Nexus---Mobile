import { CommunityShell } from './_CommunityShell';

export default function CommunityDicasScreen() {
  return (
    <CommunityShell
      title="Comunidade — Dicas"
      lead="Espaço para trocar ideias sobre estudo, organização e produtividade com outros estudantes Nexus."
      bullets={[
        'Partilhe rotinas e métodos que funcionam para si.',
        'Peça sugestões sobre materiais, ferramentas ou planeamento.',
        'Mantenha o tom respeitoso e construtivo.',
      ]}
      footnote="Em breve poderá integrar-se com canais oficiais da comunidade; por agora use este espaço como referência ao participar nos eventos e grupos anunciados pela equipa Nexus."
    />
  );
}
