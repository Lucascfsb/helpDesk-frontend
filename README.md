# HelpDesk Frontend

Aplicação web do HelpDesk para abertura e acompanhamento de chamados de suporte técnico. A interface adapta as páginas e ações disponíveis de acordo com o perfil autenticado.

## Links

- **Aplicação publicada:** pendente — inserir a URL após a publicação.
- **API:** informe a URL pública no `VITE_API_URL` da hospedagem.

## Funcionalidades

- **Cliente:** cadastro, abertura de chamados, consulta de chamados e atualização de perfil.
- **Técnico:** consulta de chamados atribuídos, atualização de status e gerenciamento da disponibilidade e do perfil.
- **Administrador:** gerenciamento de chamados, clientes, técnicos e serviços.

## Tecnologias

- React 19 e TypeScript
- Vite 8
- React Router 7
- Tailwind CSS 4
- Axios

## Pré-requisitos

- Node.js `^20.19.0` ou `>=22.12.0`
- npm
- Backend HelpDesk em execução e acessível

## Executar localmente

1. Clone o repositório e entre na pasta do frontend:

   ```bash
   git clone <URL_DO_REPOSITORIO>
   cd helpDesk-frontend
   ```

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Crie um arquivo `.env.local` na raiz do projeto e configure a URL da API:

   ```env
   VITE_API_URL=http://localhost:3333
   ```

   Se não houver `VITE_API_URL`, o frontend também usa `http://localhost:3333` como padrão. O arquivo `.env.local` é local e não deve ser enviado ao repositório.

4. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

   O Vite informará no terminal o endereço local da aplicação, normalmente `http://localhost:5173`.

O backend deve estar iniciado e acessível pela URL configurada. Para preparar o banco e iniciar a API, consulte o README do repositório do backend.

## Scripts

| Comando | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento do Vite. |
| `npm run build` | Executa a verificação TypeScript e gera o build de produção em `dist/`. |
| `npm run lint` | Executa o ESLint no projeto. |
| `npm run preview` | Serve localmente o build já gerado em `dist/`. Execute `npm run build` antes. |

O `package.json` não define um script `npm test`. A validação disponível por comandos é feita com `npm run lint` e `npm run build`; para verificar os fluxos da aplicação, use o roteiro manual abaixo.

## Usuários de exemplo e validação manual

Para testar localmente os perfis de administrador e técnico, inicie o backend e execute o seed **no repositório do backend e somente em um banco local de desenvolvimento**:

```bash
npm run seed
```

> **Atenção:** o seed apaga os dados existentes do backend antes de criar os dados de exemplo. Não o execute em produção nem em um banco com dados que deseja preservar.

Contas criadas pelo seed, todas com a senha local `123456`:

| Perfil | E-mail |
| --- | --- |
| Administrador | `admin@email.com` |
| Técnico | `carlos@tech.com` |
| Técnico | `ana@tech.com` |
| Técnico | `roberto@tech.com` |

Essas credenciais são exclusivamente para desenvolvimento local. Não as utilize em uma instância publicada. Não há cliente criado pelo seed; cadastre um cliente pela tela **Criar conta**.

Checklist de smoke test:

- **Cliente:** criar conta, entrar, abrir um chamado e conferir a listagem e os detalhes.
- **Técnico:** depois de abrir um chamado como cliente em um horário disponível, entre com o técnico atribuído e confira o chamado e as ações disponíveis nos detalhes.
- **Administrador:** entrar com a conta do seed e conferir chamados, clientes, técnicos e serviços.
- **Rotas:** atualizar a página estando em uma rota interna, como `/chamados`, e conferir que a aplicação continua carregando.
- **API:** confirmar que as ações carregam dados e são concluídas sem erro de conexão.

## Deploy na Vercel

O projeto inclui `vercel.json` para redirecionar as rotas do React Router à entrada da aplicação. Para publicar:

1. Importe este repositório na Vercel.
2. Configure a raiz do projeto como a raiz deste repositório, que já contém o frontend.
3. Use `npm run build` como comando de build e `dist` como diretório de saída.
4. Em **Environment Variables**, configure `VITE_API_URL` com a URL pública da API.
5. Faça o deploy e teste o acesso direto e a atualização de páginas internas.

`VITE_API_URL` é incorporada ao bundle durante o build; atualize a variável na Vercel e faça um novo deploy sempre que mudar a URL da API. Como esse valor é disponibilizado no navegador, não coloque segredos nele. A API também precisa aceitar requisições da origem do frontend publicado.

### URL publicada

> **Frontend:** pendente — preencher após o deploy na Vercel.

## Estrutura

```text
src/
├── components/   # Componentes reutilizáveis e layouts por perfil
├── contexts/     # Estado de autenticação
├── pages/        # Páginas de autenticação, cliente, técnico e administrador
├── routes/       # Rotas separadas por perfil
├── services/     # Cliente HTTP da API
├── types/        # Tipos do domínio
└── utils/        # Funções utilitárias
```
