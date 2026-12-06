# Integração Web, API e CLI

```mermaid
flowchart LR
    Browser[Browser] -->|HTTPS e cookie de sessão| Nginx
    CLI[Keyora CLI] -->|HTTPS e Bearer| Nginx
    Nginx -->|Portal e consola| Web[TanStack Start]
    Nginx -->|Web API e callback OIDC| Gateway
    Nginx -->|REST pública para o CLI| API[Keyora API]
    Gateway -->|REST e Bearer da sessão| API
    Gateway -->|Sessões cifradas| Redis
    API --> PostgreSQL
    API --> KMS[Provider criptográfico]
    Browser -->|Autenticação e MFA| IdP[Fornecedor OIDC]
    API -->|Code exchange e JWKS| IdP
```

## Preparar o login

Para desenvolver com uma conta local, corre na pasta `keyora-api`:

```sh
./scripts/init-web-local.sh
```

O script configura o Keycloak, regista o callback e cria o primeiro administrador e o projecto fictício `auth-service`. Importa `.local/oidc-dev/tls/ca.pem` como CA de confiança no browser de desenvolvimento. Abre `https://127.0.0.1:9443/login` e entra com o utilizador `keyora-dev`. Consulta a palavra-passe com `cat .local/oidc-dev/config/password`. Esta instalação usa dados próprios e pode ser parada com `./scripts/init-web-local.sh stop`. O Compose precisa de suportar as tags `!reset` e `!override`.

### Usar um fornecedor existente

1. No fornecedor de identidade, cria um cliente para Authorization Code com PKCE S256. Regista `https://127.0.0.1/oidc/callback` como callback exacto para desenvolvimento ou o equivalente no domínio HTTPS da instalação. O fornecedor gere verificação de email, recuperação, MFA e inscrição.
2. Na pasta `keyora-api`, corre `./scripts/init-dev.sh` para criar os ficheiros locais. Em `.local/oidc.json`, adiciona o cliente com `id`, `issuer`, `clientId`, `redirectUri` e `algorithms`. Se o IdP exigir `clientSecret`, coloca-o só no ficheiro protegido da API. Adapta o exemplo de configuração em `keyora-api/docs/OPERATIONS.md`.
3. Exporta o ID e o issuer exactos do cliente antes de iniciar o Compose. Para um domínio diferente da instalação local, define também `KEYORA_WEB_ORIGIN` e fornece o certificado correspondente ao Nginx.

```sh
export KEYORA_OIDC_PROVIDER=company
export KEYORA_OIDC_ISSUER=https://id.example.invalid/realms/keyora
./scripts/init-web-dev.sh
```

4. Se for a primeira instalação, associa uma identidade administrativa verificada na API. O `sub` é o identificador estável emitido pelo IdP para aquele cliente. Correr o bootstrap a partir da pasta `keyora-api`.

```sh
docker compose -f compose.yaml -f compose.web.yaml --profile tls \
  exec api npm run bootstrap:admin -- company '<sub-verificado>' 'Administrador Keyora'
```

5. Na Web, abre `/login`, entra e cria uma organização, um projecto e um ambiente. Se já tiveres uma organização, selecciona-a na barra superior.

Em instalações com CA privada, o browser e o processo que contacta o IdP precisam de confiar nessa CA. O CLI aceita a opção `--ca`. O gateway requer que o endpoint de autorização publicado pelo IdP pertença à mesma origem HTTPS do issuer e que anuncie o callback exacto.

## Ligar o CLI

Abre **CLI** na consola para copiar os comandos da instância e obter a configuração do ambiente seleccionado. Em desenvolvimento, acrescenta a CA local ao perfil. Para um IdP público, substitui o issuer fictício abaixo pelo real.

```sh
keyora --profile local config set-server https://127.0.0.1 \
  --ca '/caminho/keyora-api/.local/tls/ca.pem' \
  --issuer https://id.example.invalid/realms/keyora \
  --provider company \
  --callback https://127.0.0.1/oidc/callback
keyora config use local
keyora login
```

Executa os comandos na pasta da aplicação.

```sh
keyora init
keyora run -- npm run dev
```

O `init` selecciona o projecto e o ambiente com autorização na API. O callback do login aberto pelo CLI pede o URL completo de retorno no terminal. O fluxo Device depende do IdP. Para pipelines, segue o fluxo de identidade de máquina configurado na API.

## Navegação

- `/` apresenta o produto e leva ao login e a `/cli`.
- `/app` apresenta indicadores e actividade para organizações com permissão de auditoria.
- Organizações, projectos e ambientes definem o âmbito da consola.
- Segredos e chaves permitem gerir os recursos no ambiente seleccionado.
- Acessos, identidades e pedidos de acesso gerem autorização e acesso temporário.
- Auditoria e centro de segurança apresentam eventos registados. Definições inclui as sessões e a política de rotação.

## Deploy da Web

Usa `./scripts/init-web-dev.sh` na pasta `keyora-api`. O script verifica as redes Docker existentes antes de escolher uma faixa para os proxies de confiança e reutiliza a rede da Keyora nos arranques seguintes. Para escolher uma faixa manualmente, define `KEYORA_WEB_SUBNET`, `KEYORA_NGINX_IP` e `KEYORA_GATEWAY_IP` em conjunto antes de correr o script.

Para produção, cria imagens com os alvos `web` e `gateway`. Encaminha `/web-api/` e `/oidc/callback` ao gateway e `/api/v1/` à API. O gateway precisa do URL da API, endereço público HTTPS e de um ficheiro binário de 32 bytes montado em `KEYORA_WEB_SESSION_KEY_FILE`, legível apenas pela identidade que o executa. Configura `REDIS_URL_FILE`, `KEYORA_WEB_TRUST_PROXY` com o IP exacto do proxy e os mesmos issuer e provider usados na API. Usa uma rede privada isolada ou TLS entre serviços, Redis protegido e um certificado público ou distribuído pela CA da instalação. A API continua responsável pelo KMS, base de dados e autorização. Publica apenas o proxy.
