# My Secret Santa · Requisitos do produto

Versão inicial · [Índice](README.md) · [Critérios de teste](TASKS.md)

## Objetivo

Organizar eventos familiares pelo celular ou computador, preservar a surpresa de quem organiza e permitir consulta deliberada em caso de dúvida. O envio é individual e depende de confirmação humana. A numeração corresponde à entrevista.

## Participação e distribuição

- **Q01** O organizador também participa. A surpresa depende da confiança em quem possui os links.
- **Q02** Cada participante recebe um link individual pelo WhatsApp e abre a página sem login. Conversa, prévia, título da página e painel não exibem o nome sorteado. O organizador pode abrir o mesmo link para conferir o resultado.
- **Q03** Registrar cada revelação solicitada pelo botão. Mostrar situação, total, primeira e última data e hora. Acesso, recarga e prévia automática não contam. Uma consulta do organizador pelo link também conta.
- **Q04** Abrir a conversa individual com texto preenchido. O organizador confirma o envio no WhatsApp. Sem disparo automático.
- **Q05** Cada pessoa presenteia e é presenteada exatamente uma vez. Proibir tirar a si mesmo, o parceiro cadastrado e trocas recíprocas. Se nenhuma combinação existir, explicar o impedimento antes de bloquear o evento.
- **Q06** Cadastro manual pelo organizador com nome, WhatsApp e parceiro opcional selecionado entre os participantes. Vincular e desvincular nos dois sentidos.
- **Q07** Apenas o nome do evento é obrigatório. Data e horário, local, valor mínimo e máximo em reais, mensagem do organizador, observações, regras e imagem de capa são opcionais. Exibir os dados preenchidos na página de revelação.
- **Q08** Listas de desejos ficam fora do escopo.

## Experiência e administração

- **Q09** No celular, apresentar o presente fechado, botão “Abrir meu presente”, contagem de três segundos, abertura animada, confetes e nome sorteado.
- **Q10** Natal clássico, com vermelho, verde, dourado, pinheiros, enfeites, luzes, neve suave e caixa verde com laço vermelho.
- **Q11** Restringir o painel e todas as operações administrativas à conta Google autorizada.
- **Q12** Permitir novo sorteio a qualquer momento. Confirmar o cancelamento e exigir confirmação reforçada se já houve revelações. Invalidar todos os links antigos, preservar o histórico, liberar a edição e gerar novos links somente após nova revisão e sorteio. Recomeçar os dois indicadores de progresso.
- **Q13** Criar, editar quando permitido, duplicar e arquivar eventos independentes. Duplicar configurações, participantes e casais sem copiar resultados, links, envios ou histórico.
- **Q14** Permitir editar o modelo antes do sorteio, visualizar uma prévia por participante e restaurar o padrão. Substituir as seis variáveis abaixo, omitindo linhas opcionais vazias no padrão.
- **Q15** Permitir configurar o vencimento. Por padrão, usar 24 horas após a confraternização. Aceitar prorrogação e encerramento manual. Após o término, mostrar aviso sem revelar o resultado e preservar o histórico administrativo.
- **Q16** Ao voltar do WhatsApp, perguntar “Você enviou a mensagem para Ana?”. Somente uma resposta afirmativa confirma o envio. Exibir contagens e percentuais separados de participantes com envio confirmado e com pelo menos uma revelação. Reenviar o mesmo link ativo sem duplicar o progresso.
- **Q17** Next.js, TypeScript, Tailwind CSS, Supabase, Google OAuth, GitHub privado e Vercel Hobby. Seguir a documentação oficial da Vercel e acompanhar as cotas gratuitas.
- **Q18** Nome My Secret Santa, repositório pretendido `my-secret-santa`, interface em português brasileiro.
- **Q19** Painel claro, moderno, com detalhes natalinos discretos, verde, vermelho e dourado. Tabelas com busca e filtros, indicadores de progresso e layout responsivo.
- **Q20** Menu lateral no computador e navegação adaptada ao celular. Telas de Meus eventos, Visão geral, Participantes, Sorteio, Mensagens, Histórico e Configurações.

## Integridade e revisão

- **Q21** Bloquear todos os dados após o sorteio, inclusive nome, telefone, casais, capa, mensagem, valores e local. Qualquer correção exige cancelamento e nova rodada.
- **Q22** As únicas mudanças permitidas na rodada são prorrogar a validade e encerrar manualmente. Enviar, reenviar, revelar e consultar registros continuam disponíveis conforme a validade.
- **Q23** Aceitar o mesmo telefone para várias pessoas, sinalizar a repetição e manter links e contagens individuais. Quem compartilha a conversa poderá abrir ambos.
- **Q24** Aceitar de 3 a 30 participantes no sorteio e verificar viabilidade antes da confirmação.
- **Q25** A cada novo acesso válido, voltar ao presente fechado e repetir toda a animação ao clicar. Cada nova revelação deliberada conta.
- **Q26** Efeitos de contagem, abertura e sinos, com controle de som e sem música de fundo.
- **Q27** Identificar “Este participante sou eu” no cadastro. Oferecer o botão “Abrir meu presente” no painel e o envio para o próprio WhatsApp com a mesma experiência e histórico.
- **Q28** Revisão obrigatória com participantes, casais, regras, telefones repetidos, valores, validade e viabilidade. Exibir aviso de bloqueio e exigir confirmação explícita antes do sorteio.
- **Q29** Demonstração isolada com pessoas fictícias, simulação do sorteio, prévia de mensagem, animação e sons no celular. Nenhuma alteração em eventos reais.

## Modelo inicial de mensagem

> 🎄 *{evento}* 🎁
>
> Olá, {nome}! O nosso sorteio foi realizado!
>
> 📅 {data}<br>
> 📍 {local}<br>
> 💰 {valor}
>
> 🎅 Clique para abrir seu presente e descobrir quem você tirou!
>
> {link}
>
> 🤫 Guarde segredo!

O campo `{nome}` identifica quem recebe a mensagem. Nenhuma variável expõe quem essa pessoa tirou.

## Propostas para casos ainda não definidos

- Sem data e hora completas, manter os links ativos até encerramento manual, salvo prazo explícito. Mostrar essa condição na revisão.
- Usar o fuso de Brasília como padrão, visível na revisão. Guardar instantes em UTC.
- Após expiração automática, permitir reativação por prorrogação. Encerramento manual é definitivo para esses links. Arquivar apenas organiza a lista, sem alterar a validade.
- Na duplicação, limpar data e vencimento para evitar convites vencidos. Exigir que o modelo contenha o link antes do sorteio.
