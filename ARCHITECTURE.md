# Arquitetura

## Implementação atual

A rota / em modo portfólio apresenta a demonstração de /demo. Ela usa sessionStorage, com o mesmo núcleo de regras do painel autenticado. A simulação não consulta bancos. No modo pessoal, as ações de servidor validam a sessão antes de chamar esse núcleo.

O painel pessoal usa public.santa_workspace com RLS e controle otimista de versão. A chave de dados protege o documento com AES-256-GCM. A chave separada de convites autentica o identificador de cada pessoa e rodada. O visitante recebe somente a ficha de seu convite e solicita o nome pelo botão. O servidor de entrega exige credenciais de banco dedicadas e restritas. Consulte [Segurança](SECURITY.md).

O modelo normalizado e as transações descritos a seguir são propostas de evolução. As tabelas privadas iniciais ainda não substituem o documento cifrado.

[Requisitos](PRD.md) · [Plano de testes](TASKS.md)

Desenho para validação antes da implementação. As escolhas técnicas abaixo detalham as regras da entrevista.

## Fronteiras

- Next.js App Router e TypeScript estrito na Vercel. Server Components por padrão. Reservar componentes de cliente para formulários, retorno do WhatsApp, animações e som. Tailwind CSS para o visual responsivo.
- Supabase Auth com Google OAuth. Verificar no servidor a identidade Google autenticada e o identificador autorizado em cada leitura ou operação administrativa. Repetir o controle com políticas RLS do PostgreSQL. Negar acesso direto às tabelas privadas de resultados, links e auditoria pelo navegador.
- Supabase Storage para capas. Restringir escrita ao organizador durante edição, validar formato e tamanho e preservar as versões utilizadas nos sorteios.
- O WhatsApp recebe apenas texto e URL por ação do organizador. Normalizar o telefone internacional e codificar a mensagem. Guardar o convite pendente antes de abrir a conversa. Ao retornar ou recarregar, pedir confirmação nominal. Resposta negativa ou ignorada não incrementa o total.

## Modelo relacional proposto

| Entidade | Dados e invariantes |
| --- | --- |
| events | Dono, nome, configurações, modelo, fuso, versão, arquivamento e referência à rodada atual |
| participants | Evento, nome, telefone e identificação do organizador. Telefone pode repetir. No máximo um organizador por evento |
| couples | Dois participantes distintos do mesmo evento. Impedir que alguém pertença a dois casais |
| draws | Evento, sequência, cópia imutável da configuração, datas de criação, vencimento efetivo, encerramento e cancelamento |
| draw_members | Cópia dos participantes e vínculos daquela rodada, independente das edições posteriores |
| assignments | Rodada, presenteador e presenteado. Referências compostas na mesma rodada, unicidade em cada papel |
| invitations | Um por presenteador e rodada, identificador opaco, referência da chave e revogação |
| activity | Rodada, convite quando aplicável, ação, instante do servidor e identificador de operação único para evitar duplicidade |

Separar registros históricos dos cadastros editáveis. Não apagar em cascata uma rodada ao corrigir o cadastro. O painel agrega atividades por convite, sem retornar pares. Primeira e última revelações usam mínimo e máximo dos horários. O progresso usa participantes distintos sobre o total da rodada.

## Sorteio e bloqueio

1. Na revisão, validar campos e montar um grafo com participantes como vértices. Remover autoatribuições e ambas as direções de cada casal.
2. A demonstração embaralha os participantes com Fisher–Yates e randomInt, ligando cada pessoa à próxima e a última à primeira. Rejeita rodas em que parceiros são vizinhos. Só produz ciclos únicos, sem garantia de distribuição uniforme sobre todas as soluções.
3. Após 128 tentativas, construir uma roda intercalando as duas metades dos casais em mesma ordem e acrescentando os solteiros ao fim. Para um único casal, separar com um solteiro e deixar pelo menos outro ao fim. Com três pessoas e casal, rejeitar antes de iniciar.
4. Na confirmação, travar o evento em transação, conferir a versão revisada e validar novamente todos os pares. Gravar rodada, cópias, atribuições e convites atomicamente. Impedir duas rodadas correntes. Rejeitar mudanças posteriores inclusive por chamadas diretas ao servidor.
5. Cancelar sob o mesmo bloqueio. Reavaliar se houve revelações antes de aceitar a confirmação. Revogar todos os convites e liberar edição na mesma transação. Nunca reativar links cancelados. Expirar ou encerrar não libera edição.

## Caminho de uma revelação

- Proposta de URL em `/revelar#<credencial>`. O fragmento fica fora da requisição inicial. Validar em aparelhos reais se o WhatsApp preserva o fragmento. Metadados genéricos, sem scripts de terceiros na página e sem informações pessoais na prévia.
- Gerar credenciais individuais com biblioteca consolidada, guardar o resumo para consulta e uma cópia cifrada recuperável pelo servidor para reenvio. Restringir o acesso à chave ao servidor. Evitar credenciais em logs, rastreamento, mensagens de erro ou histórico de atividades.
- Ao abrir, consultar via POST a situação do convite e os dados permitidos para apresentação. Não entregar o nome sorteado, nem oculto no HTML. Convites inválidos, cancelados ou encerrados não retornam dados pessoais.
- Depois do clique e da contagem, executar POST de revelação. Validar novamente credencial, rodada e prazo no servidor. Registrar a operação e obter o resultado na mesma transação. Repetir a mesma requisição por falha de rede não pode duplicar o registro. Novo clique deliberado gera nova operação.
- Respostas privadas com `Cache-Control: private, no-store`. Remover o resultado da tela ao restaurar a página pelo histórico. Não registrar o nome sorteado em telemetria. O histórico comprova uma solicitação atendida, sem provar leitura ou identidade.
- Usar botão acessível por teclado, anunciar o resultado a leitores de tela, respeitar redução de movimento e preservar a opção de silenciar. A demonstração usa dados fictícios isolados, sem envio real.

## Publicação e referências

Separar desenvolvimento, preview e produção, com dados fictícios em preview. Aprovar as URLs de retorno OAuth por ambiente. Manter segredos fora do Git e de variáveis públicas. Usar prévias do repositório privado para revisar alterações e publicar a versão validada na Vercel. Antes do lançamento, conferir cotas, acesso, erros, restauração e reversão da versão.

- [Checklist de produção da Vercel](https://vercel.com/docs/production-checklist)
- [Ambientes da Vercel](https://vercel.com/docs/deployments/environments)
- [Variáveis sensíveis](https://vercel.com/docs/environment-variables/sensitive-environment-variables)
- [Plano Hobby](https://vercel.com/docs/plans/hobby)
- [Google no Supabase Auth](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
- [Conversas por link no WhatsApp](https://faq.whatsapp.com/5913398998672934/)

Q04/Q16 — Links diretos para WhatsApp Web no computador e api.whatsapp.com no celular. Copiar mensagem preserva o texto original sem confirmar envio.

Q16 — Confirmação idempotente na rodada ativa, com até duas novas tentativas após falha de gravação. Demais operações mantêm o controle de versão.
