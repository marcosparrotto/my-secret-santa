# Orientações de desenvolvimento

1. Leia PRD.md antes de alterar comportamento. Relacione cada mudança às decisões Q01–Q29. Separe propostas de requisitos aprovados. Atualize ARCHITECTURE.md e TASKS.md ao mudar o desenho ou concluir trabalho verificável.
2. Consulte a documentação oficial da Vercel e do Next.js para as versões usadas. Prefira TypeScript estrito, Server Components e validação no servidor. Mantenha a interface em pt-BR.
3. Proteja as operações no servidor e no banco. Nunca coloque segredos no cliente, no Git, em capturas ou logs. Não exponha a lista de pares em interfaces, prévias ou respostas administrativas.
4. Preserve o bloqueio após sorteio, a invalidação atômica dos links e o histórico. Teste casos de corrida, repetições e expiração. Nunca use telefones ou resultados reais em demonstrações e testes.
5. Valide teclado, contraste, redução de movimento e telas pequenas. Separe o estado de envio confirmado do estado de revelação.
6. Antes de entregar código, execute os scripts disponíveis de lint, tipos, testes e build. Documente comandos reais no README ao criar o projeto. Informe falhas e verificações pendentes. Não marque como concluído o que não foi validado.
