# Plano — Keyora Secrets & Key Management

## Objetivo
Construir a experiência web do Keyora em português, com tema escuro, identidade própria em grafite e verde-esmeralda, portal público e consola administrativa utilizável. Como este projeto não inclui o contrato OpenAPI nem um backend Keyora, os fluxos serão alimentados por dados de demonstração e identificados como tal; integrações planeadas não serão apresentadas como operacionais.

## Arquitetura e navegação

```text
/                         Portal público
/login  /register         Acesso e criação de conta demonstrativos
/app                     Dashboard
/app/organizations       Organizações, membros e equipas
/app/projects            Projectos e detalhes
/app/environments        Ambientes e comparação
/app/secrets             Segredos, versões e importação
/app/keys                Chaves criptográficas
/app/access              Papéis e permissões
/app/identities          Machine identities
/app/requests            Pedidos e aprovações
/app/audit               Auditoria
/app/security            Security Center
/app/integrations        Catálogo de integrações
/app/cli                 Documentação do CLI
/app/settings            Perfil e configurações
```

A consola partilha navegação lateral recolhível, cabeçalho com pesquisa, organização activa, breadcrumbs, command palette e notificações. A página inicial será o portal público; a entrada na consola abre um ambiente de demonstração, sem alegar autenticação ou isolamento real de tenant.

## Estrutura de componentes
- **Base visual:** tokens semânticos, tipografia, botões, campos, tabelas, badges, diálogos, tooltips, toast e skeletons.
- **App shell:** sidebar, header, pesquisa global, command palette, seletor de organização e navegação móvel.
- **Domínios:** dashboard e gráficos; organizações/projectos/ambientes; segredos e importação; chaves; acessos; identidades; aprovações; auditoria; segurança; integrações; CLI; definições.
- **Dados:** serviços e tipos por domínio, validação de formulários e camada local de demonstração, desenhada para substituição futura pela API `/api/v1`.
- **Qualidade:** testes unitários de regras e fluxos principais, mais verificação de navegação e apresentação em ecrãs móveis e desktop.

## Etapas
1. Definir o sistema visual escuro, a navegação e o esqueleto do portal/consola.
2. Implementar os módulos operacionais com dados de demonstração, validações, estados vazios, erros e confirmações; manter valores secretos mascarados e não persistir valores no navegador.
3. Criar os fluxos demonstrativos de acesso/importação, documentação CLI e catálogo com estados explícitos de disponibilidade.
4. Verificar páginas, acessibilidade básica, comportamento móvel, testes existentes e metadados próprios por página.

## Limites e segurança
Sem backend/API, login, permissões, auditoria, armazenamento e isolamento multi-tenant são apenas demonstrativos; não usar credenciais reais. Não inventar certificações, clientes ou métricas comerciais. Não revelar nem guardar valores de segredos após terminar a interação; não exibir material criptográfico. Integrações planeadas terão rótulo explícito.
