# Keyora Web

O Keyora Web é a consola para gerir organizações, projectos, ambientes, segredos, chaves e acessos. A Web e o CLI utilizam a mesma Keyora API.

## Arrancar localmente

Requer Node.js 24 LTS para desenvolvimento, Docker Compose para o ambiente completo e OpenSSL para o certificado local. Mantém `keyora-web`, `keyora-api` e `keyora-cli` lado a lado.

Executa o comando na pasta `keyora-api`.

```sh
./scripts/init-web-dev.sh
```

- Consola e portal em [https://127.0.0.1](https://127.0.0.1).
- API em [https://127.0.0.1/api/v1/health/live](https://127.0.0.1/api/v1/health/live).
- Guia do CLI em [https://127.0.0.1/cli](https://127.0.0.1/cli).

Importa `keyora-api/.local/tls/ca.pem` como CA de confiança no browser de desenvolvimento. Para iniciar sessão, regista um cliente no fornecedor OIDC e configura o mesmo ID, issuer e callback na API e no gateway. [Guia de integração](docs/INTEGRACAO.md)

Executa o comando na pasta `keyora-api` para parar os serviços e conservar os volumes.

```sh
./scripts/stop-web-dev.sh
```

## Desenvolver

```sh
npm install
npm run dev
npm run typecheck
npm test
npm run test:gateway
npm run contract:check
npm run build
```

O servidor Vite encaminha `/web-api` para a porta 3090. Para testar login com o certificado local, usa o endereço HTTPS do Compose. O alvo `web` do Dockerfile serve o frontend e o alvo `gateway` gere as sessões da Web.

Quando o contrato da API mudar, gera o OpenAPI na API e executa `npm run contract` na Web. A cópia em `contracts/` permite validar e compilar este repositório em separado.

```sh
npx playwright install chromium
npm run test:e2e
```

Os testes do browser utilizam respostas fictícias e verificam a fronteira entre metadados e valores. Os testes de integração da API exercitam as regras de autorização e isolamento.

- [Integração e navegação](docs/INTEGRACAO.md)
- [Segurança, fronteiras de confiança e estado dos módulos](docs/SEGURANCA.md)
