# My Secret Santa 🎄

Organize um amigo secreto de 3 a 30 pessoas, evite trocas entre casais e descubra quem você tirou abrindo um presente animado.

**Experimente em menos de um minuto.** Na página inicial, escolha **Explorar demonstração**. Abra **Sorteio**, confira os seis participantes fictícios, marque a confirmação e faça o sorteio. Em **Visão geral**, clique em **Abrir meu presente**.

## Rodar localmente

Use Node.js 24 ou 26 e npm.

```sh
npm ci
npm run dev
```

Abra [localhost:3000](http://localhost:3000). A demonstração funciona sem credenciais ou serviços externos. Ela guarda os dados na sessão da aba. Para começar de novo, use uma nova janela privada.

## O que o projeto demonstra

- **Sorteio com restrições.** Um ciclo único impede autoatribuição e reciprocidade. O algoritmo embaralha o grupo com Web Crypto, verifica os parceiros e usa uma construção determinística com ordem aleatória se necessário.
- **Ciclo de vida de um evento.** Participantes e regras ficam bloqueados após o sorteio. Cancelar invalida a rodada anterior. A contagem distingue presentes revelados de visualizações repetidas.
- **Experiência mobile.** Abertura com contagem regressiva, efeitos sonoros opcionais, animações em CSS e preferência por movimento reduzido.
- **Dois modos de execução.** A versão pública simula o WhatsApp. A configuração pessoal utiliza Google OAuth, Supabase, dados cifrados e links individuais.

## Verificações

```sh
npm test
npm run lint
npm run typecheck
npm run build
```

Com o servidor local ativo e Chrome instalado, use `node smoke.mjs` e `node scripts/archive.mjs` para verificar os fluxos em tela pequena e grande. Os testes do banco usam PostgreSQL embarcado (PGlite).

## Limites e privacidade

Use dados fictícios na demonstração. A sessão da aba contém os resultados simulados e pode ser inspecionada pelo visitante. No modo pessoal, entre com a conta autorizada para acessar os eventos reais. A demonstração permanece isolada em /demo. Qualquer pessoa com um link individual pode revelar aquele resultado. As contagens não identificam quem clicou.

[Implantação](DEPLOY.md) · [Arquitetura](ARCHITECTURE.md) · [Requisitos](PRD.md) · [Segurança](SECURITY.md)
