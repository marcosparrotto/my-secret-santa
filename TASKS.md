# Plano de entrega

[Índice](README.md) · [Requisitos](PRD.md) · [Arquitetura](ARCHITECTURE.md)

## Etapas

- [x] 01 · Registrar Q01–Q29, escopo, critérios de aceite e propostas pendentes.
- [ ] 02 · Validar o desenho inicial, decidir padrões pendentes do PRD e criar migrações, restrições, transações e políticas RLS testáveis.
- [ ] 03 · Prototipar painel e revelação em celular e computador, incluindo revisão, erros, prazo expirado e modo silencioso.
- [ ] 04 · Inicializar Next.js, TypeScript e Tailwind, configurar repositório privado, ambientes, Supabase e Google OAuth. Documentar execução local.
- [ ] 05 · Construir as sete telas, cadastro de casais, capa, duplicação, arquivamento e bloqueio de edição.
- [ ] 06 · Implementar e testar viabilidade, sorteio, cancelamento, auditoria e controle de concorrência.
- [ ] 07 · Integrar modelos, prévia, WhatsApp, confirmação no retorno e reenvio.
- [ ] 08 · Implementar convite, animação, efeitos sonoros, prazo, acessibilidade e contagens.
- [ ] 09 · Disponibilizar demonstração isolada com dados fictícios.
- [ ] 10 · Executar testes, revisar checklist da Vercel, validar cotas e domínio, publicar e verificar produção.

## Critérios de aceite para implementação

| Caso | Resultado esperado |
| --- | --- |
| 2 ou 31 pessoas | Bloquear confirmação e explicar o intervalo |
| 3 sem casal e 3 com um casal | Aceitar o primeiro e impedir o segundo antes de gerar convites |
| 4 com dois casais e 30 com quinze casais | Encontrar solução válida em ambos |
| Grupos de 3 a 30 com diferentes casais | Testar repetidamente unicidade, cobertura, ausência de autorreferência, casais e reciprocidade |
| Dois cliques em sortear ou revisão desatualizada | Criar no máximo uma rodada e rejeitar dados desatualizados |
| Edição direta após sorteio | Bloquear inclusive telefone, texto e capa. Permitir prorrogação e encerramento |
| Cancelamento concorrente com primeira revelação | Exigir confirmação reforçada se a revelação foi registrada primeiro. Se cancelado primeiro, negar revelação |
| Duplicar evento e refazer sorteio | Isolar cópias, revogar apenas links da rodada cancelada e preservar seu histórico |
| Dois participantes com um telefone | Avisar, gerar links diferentes e manter progresso individual |
| Voltar do WhatsApp sem confirmação ou reenviar | Não presumir envio. Reenvio preserva link e não duplica contagem |
| Abrir prévia, recarregar, clicar duas vezes em acessos distintos | Contar somente as duas revelações. Repetir animação e atualizar horários |
| Mesmo pedido repetido após falha de rede | Registrar apenas uma vez |
| Link expira durante contagem | Impedir resultado e registro de sucesso. Testar também prorrogação e término manual |
| Login não autorizado e acesso sem sessão | Negar dados administrativos. Permitir somente a experiência pública com convite válido |
| Inspecionar prévia e respostas antes do clique | Nenhum nome sorteado, credencial em logs ou lista de pares |
| Demonstração no celular | Reproduzir animação, som e prévia sem tocar em dados reais ou enviar mensagens |
| Participante organizador | Painel e WhatsApp abrem o mesmo convite e compartilham histórico |

Os cenários acima são testes planejados. A implementação ainda não começou.

## Primeiro incremento local

- [x] Git, Next.js, TypeScript, Tailwind, ESLint e build local.
- [x] Migração inicial com oito tabelas e RLS sem permissões públicas. Teste em PostgreSQL embarcado com PGlite.
- [x] Algoritmo em ciclo único e testes de 3 a 30 participantes.
- [x] Revisão fictícia, simulação, contagem com áudio e revelação validadas em Chrome com viewport móvel.
- [ ] Completar políticas, transações e bloqueios. Integrar login, persistência e WhatsApp. Finalizar animações, confetes, acessibilidade e testes de dispositivo real.

## Painel de demonstração
- [x] Sete telas, edição, casais, duplicação, arquivamento e revisão de sorteio.
- [x] Simulação de envio, reenvio, revelação, histórico, prorrogação, encerramento e cancelamento em memória.
- [x] Presente em CSS, neve, confetes, contagem e opção de som.
- [x] Roteiro de integração em Chrome com 375 e 1300 pixels em smoke.mjs.
- [ ] Capa, filtros avançados, revisão visual e acessibilidade em dispositivos reais. Persistência, autenticação, convites externos e integração de envio continuam pendentes.

## Supabase remoto

- [x] Projeto my-secret-santa criado em São Paulo. Migrações iniciais e índices aplicados. Conectividade do Auth validada.
- [ ] Habilitar Google OAuth e autorizar somente a conta do organizador antes de conectar os dados do painel.

- [x] Login Google, callback, renovação e saída implementados. RLS testada localmente com identidades simuladas. Persistência cifrada e controle de versão implementados.
- [ ] Validar ciclo completo com a conta real, incluindo uma gravação persistente e nova sessão.

- [x] Mensagens com link individual e confirmação manual, rota pública e validação de vigência.
- [ ] Verificar em produção com conta Google, chave de servidor e telefone do organizador.

- Q04/Q16 — Testes de codificação de emojis e fragmento do convite. Conferência no WhatsApp real pendente.

- Q16 — Confirmação manual sem reenvio e teste de concorrência com revelação.

- Q04 — Restaurado wa.me para todos os dispositivos, mantendo cópia e confirmação.

- Q02 — Prévia de /revelar com título e descrição fixos, sem dados do sorteio.

- Q02/Q27/Q29 — Botão “Revelar meu amigo secreto” antes da contagem no convite, painel e demonstração.
