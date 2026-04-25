# API Movies - Coleção de Filmes

Uma API RESTful de Coleção de Filmes construída com Node.js, Express.js e TypeScript. A API gerencia filmes e diretores em um banco de dados relacional PostgreSQL, utilizando Prisma como ORM e Docker para containerização.

## 🚀 Começando

Essas instruções permitirão que você obtenha uma cópia do projeto em operação na sua máquina local para fins de desenvolvimento e teste.

Consulte **[Implantação](#-implantação)** para saber como implantar o projeto.

### 📋 Pré-requisitos

- [Node.js](https://nodejs.org/) (v24 ou superior)
- [Docker](https://www.docker.com/) e [Docker Compose](https://docs.docker.com/compose/)
- [Git](https://git-scm.com/)

```bash
node -v   # v24.x
docker -v # Docker version 27.x
```

### 🔧 Instalação

Clone o repositório:

```bash
git clone https://github.com/Gustavo-Siq0/AWS_FS_NODEJS_ABR26_COMPASS_APIMovies.git
cd AWS_FS_NODEJS_ABR26_COMPASS_APIMovies
```

Instale as dependências:

```bash
npm install
```

Crie o arquivo `.env.development` na raiz do projeto:

```env
PORT=3000
POSTGRES_USER=movies_user
POSTGRES_PASSWORD=movies_pass
POSTGRES_DB=movies_db
POSTGRES_HOST=db
POSTGRES_PORT=5432
DATABASE_URL=postgresql://movies_user:movies_pass@db:5432/movies_db
```

Suba os containers com Docker:

```bash
npm run docker:up
```

A API estará disponível em `http://localhost:3000`. Verifique com:

```bash
curl http://localhost:3000/health
# {"status":"ok"}
```

### 📡 Endpoints

#### Directors

| Método   | Rota                    | Descrição                          |
|----------|-------------------------|------------------------------------|
| `POST`   | `/directors`            | Criar um novo diretor              |
| `GET`    | `/directors`            | Listar todos os diretores          |
| `GET`    | `/directors/:id`        | Buscar diretor por ID              |
| `GET`    | `/directors/:id/movies` | Listar filmes de um diretor        |
| `PUT`    | `/directors/:id`        | Atualizar um diretor               |
| `DELETE` | `/directors/:id`        | Deletar um diretor                 |

#### Movies

| Método   | Rota           | Descrição                                      |
|----------|----------------|-------------------------------------------------|
| `POST`   | `/movies`      | Criar um novo filme                             |
| `GET`    | `/movies`      | Listar filmes (filtros: title, genre, releaseYear) |
| `GET`    | `/movies/:id`  | Buscar filme por ID                             |
| `PUT`    | `/movies/:id`  | Atualizar um filme                              |
| `DELETE` | `/movies/:id`  | Deletar um filme                                |

#### Exemplos de requisição

**Criar diretor:**
```bash
curl -X POST http://localhost:3000/directors \
  -H "Content-Type: application/json" \
  -d '{"name": "Christopher Nolan"}'
```

**Criar filme:**
```bash
curl -X POST http://localhost:3000/movies \
  -H "Content-Type: application/json" \
  -d '{"title": "Inception", "description": "A thief who steals corporate secrets through dreams.", "releaseYear": 2010, "genre": "Sci-Fi", "directorId": 1}'
```

## ⚙️ Executando os testes

Os testes unitários utilizam Jest com mocks do Prisma, sem dependência do banco de dados.

```bash
npm test
```

### 🔩 Testes de serviço

Verificam as regras de negócio dos serviços de `Director` e `Movie`, incluindo:
- Criação com validação de duplicidade
- Busca por ID com tratamento de 404
- Atualização com verificação de conflito de nomes
- Deleção com proteção contra exclusão de diretores com filmes vinculados

```bash
npx jest tests/unit/services --verbose
```

### ⌨️ Testes de validação

Verificam os middlewares de validação manual dos campos de entrada:
- Campos obrigatórios, tipos, limites de caracteres
- Validação de `releaseYear` (>= 1888 e <= ano atual)
- Validação de `directorId` (inteiro positivo)

```bash
npx jest tests/unit/middlewares --verbose
```

### 📊 Cobertura de testes

```bash
npm run test:coverage
```

## 📦 Implantação

Usando Docker Compose para subir a aplicação com banco de dados PostgreSQL:

```bash
# Subir containers (build + start)
npm run docker:up

# Ver logs da API
npm run docker:logs

# Parar containers
npm run docker:down
```

O Docker Compose configura:
- **PostgreSQL 17** (Alpine) com volume persistente
- **API Node.js** com hot-reload via `tsx watch` e migrations automáticas

## 🛠️ Construído com

* [Node.js](https://nodejs.org/) - Runtime JavaScript
* [Express.js](https://expressjs.com/) v5 - Framework web
* [TypeScript](https://www.typescriptlang.org/) - Superset tipado de JavaScript
* [Prisma](https://www.prisma.io/) - ORM para banco de dados
* [PostgreSQL](https://www.postgresql.org/) - Banco de dados relacional
* [Jest](https://jestjs.io/) - Framework de testes
* [Docker](https://www.docker.com/) - Containerização

## 📌 Versão

Foi usado [SemVer](http://semver.org/) para controle de versão. Para as versões disponíveis, observe as [tags neste repositório](https://github.com/Gustavo-Siq0/AWS_FS_NODEJS_ABR26_COMPASS_APIMovies/tags).

## 📖 Experiência

Este projeto marcou um passo importante na minha evolução como desenvolvedor. No início do desenvolvimento, conceitos como separação de responsabilidades em camadas (controllers, services, repositories) e a configuração de um ambiente TypeScript do zero ainda exigiam bastante pesquisa e atenção. Ao longo do processo, esses padrões foram se tornando mais naturais e a tomada de decisões ficou progressivamente mais fluida.
A integração com o Prisma ORM trouxe um contato mais maduro com bancos de dados relacionais — desde a modelagem do schema e definição de relacionamentos até a criação de migrations e a escrita de queries tipadas. A implementação dos testes unitários com Jest, utilizando mocks do Prisma para isolar a lógica de negócio do banco de dados, foi outro ponto de crescimento significativo: exigiu pensar na arquitetura de forma mais desacoplada e testável.
No geral, o projeto consolidou habilidades que estavam em construção e abriu espaço para práticas que pretendo levar para os próximos desafios, como validação robusta de entrada, tratamento centralizado de erros e uso consistente de logs descritivos.
Realmente faz jus ao nome, um desafio! apesar das dificuldades, foi henriquecedor fazer esse projeto, me sinto realizado pelo conhecimento aprendido e aplicado, agradeço imensamente aos mestres Jailson e William todos os ensinamentos nos Workshops, a Ana com seu carisma todo o carinho e as dúvidas tiradas, agradeço demais a oportunidade. 

## ✒️ Autores

* **Gustavo Siqueira** - *Desenvolvimento completo* - [Gustavo-Siq0](https://github.com/Gustavo-Siq0) 
