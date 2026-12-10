# Peoplehubcommunity

baseado nesses arquivos, usando a logo criada, e a identidade visual, crie um site com todos os recursos descritos no relatório, com todas as abas e funçoes oferecidas

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/985c2b6e-9f0f-4349-bf69-f9c3879bc402).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Concedendo o papel de RH (`rh`) a um usuário

O Painel do RH (`/rh`) e as ações administrativas em Avisos, Sugestões, Pedidos de Atendimento e Resumo da Avaliação exigem o papel `rh` na tabela `public.user_roles`.

Para atribuir o papel `rh` a um colaborador já cadastrado, execute no SQL Editor do Lovable Cloud / Supabase:

```sql
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'rh'::public.app_role
FROM auth.users
WHERE email = 'usuario@empresa.com'
ON CONFLICT (user_id, role) DO NOTHING;
```

Ou diretamente pelo UUID do usuário:

```sql
INSERT INTO public.user_roles (user_id, role)
VALUES ('<UUID_DO_USUARIO>', 'rh');
```
