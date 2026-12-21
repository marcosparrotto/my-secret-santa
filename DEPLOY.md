# Publicar na Vercel

## Portfólio público

1. Em https://vercel.com/new importe o repositório como projeto Next.js. Use a raiz do repositório.
2. Deixe as variáveis de ambiente vazias. O padrão é `portfolio`. Não conecte o Supabase pessoal.
3. Clique em Deploy. Abra a URL em uma janela anônima e clique em **Explorar demonstração**. O login real e o envio ficam desativados.

## Login e demonstração no mesmo endereço

No mesmo projeto, ative o modo pessoal para exibir o botão Google e manter a demonstração pública em /demo. Restrinja quem pode publicar na branch de produção. Nunca carregue segredos em builds de contribuições externas. Previews na Vercel permanecem em modo demonstração. Use as configurações abaixo somente em Production.

- `APP_MODE=personal` libera o painel com login.
- `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` identificam seu projeto Supabase.
- `ADMIN_EMAIL` deve corresponder ao registro único da tabela privada santa.organizer.
- `WORKSPACE_KEY` protege os dados do organizador. Para uma instalação existente, preserve exatamente a chave original. Uma instalação nova exige 32 bytes aleatórios em base64.
- `SITE_URL` recebe a origem HTTPS da implantação pessoal. Não copie o endereço localhost para a Vercel.

Aplique as migrações de supabase/migrations em ordem em um banco novo. Configure o provedor Google OAuth no Supabase, registre o callback fornecido pelo Supabase no Google e permita a URL do site seguida de /auth/callback no Supabase. Desative o provedor de e-mail se usar somente Google. Após o primeiro login do organizador, desative novos cadastros para a instalação individual.

## Convites em implantação pessoal

Recurso opcional que requer validação no ambiente de destino. Sem essa configuração o envio fica inativo.

1. Revise supabase/delivery.sql com o responsável pelo banco. O arquivo prepara um papel sem login, restrito por RLS. Não é uma migração automática. Habilite login para esse papel com senha aleatória forte por um canal privado.
2. Configure INVITE_DATABASE_URL para o pooler de transações do Supabase usando o usuário santa_delivery seguido de ponto e da referência do projeto. Use senha com codificação de URL e URL sem parâmetros. A conexão exige TLS com certificado válido.
3. Configure INVITE_KEY com outros 32 bytes aleatórios em base64. Nunca reutilize WORKSPACE_KEY. Trocar a chave de convites invalida os links.
4. Marque segredos como sensíveis. Não use credenciais de administrador do banco. Teste a página de revelação em janela privada com um grupo fictício antes de convidar pessoas.
5. Em Mensagens, escolha Prévia e Enviar pelo WhatsApp. Confira o destinatário, confirme no aplicativo e registre o envio ao voltar. A entrega é manual.

Se o pooler usar a raiz do Supabase, defina INVITE_CA_BASE64 em Production com o certificado público da autoridade do projeto codificado em base64. Mantenha a verificação de TLS ativa.
