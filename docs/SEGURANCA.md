# Segurança da Web

## Fronteiras de confiança

| Fronteira         | Controlos                                                                                                                          |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Browser → consola | HTTPS, cookies HttpOnly/Secure/SameSite, validação de origem em operações de escrita e cabeçalhos de protecção no proxy            |
| Gateway → API     | Contrato OpenAPI, lista explícita de operações, Bearer de sessão, limites de payload, timeout, proxy sem seguir redireccionamentos |
| API → organização | Autorização efectiva, isolamento entre tenants, auditoria e políticas JIT verificadas pela API                                     |
| Gateway → Redis   | Sessões cifradas com AES-256-GCM, chave montada externamente, TTL e lock na rotação de refresh tokens                              |
| Browser → IdP     | OIDC com PKCE, state de uso único, origem de autorização e callback validados                                                      |

Os valores são obtidos mediante uma confirmação e vivem no estado local do diálogo. A revelação é encerrada ao fechar o diálogo, mudar de aba ou ao fim de 30 segundos. A API verifica a autorização e audita pedidos de revelação. O browser pode conservar strings em memória até à recolha pelo JavaScript. Quem controla o browser ou o processo local pode inspeccionar os valores que tem permissão para receber.

Em produção, protege o host do gateway e o disco do Redis. O comprometimento da chave de sessões e do Redis permite recuperar tokens ainda válidos. Para responder a um incidente, revoga as sessões na API e substitui a chave de sessões do gateway. Valida a identidade do proxy antes de aceitar IP encaminhado para as políticas que restringem redes. Desactiva o acesso directo aos serviços em produção.

## Capacidade disponível

Os módulos da consola utilizam as operações expostas no contrato da API. Sessões, organizações e membros, equipas, projectos, ambientes, segredos, chaves, políticas, identidades, pedidos, auditoria, notificações, integrações registadas e política de rotação usam dados da instalação. A auditoria exporta a selecção de eventos devolvida pela API. O portal inclui uma pré-visualização ilustrativa.

Transferência de propriedade, desactivação da organização, gestão de grupos, convites por email, edição de papéis, retenção de auditoria, rotação de credenciais externas, reautenticação específica por operação e postura de segurança avançada dependem de contratos adicionais. As opções de registo e recuperação são fornecidas pelo IdP quando o operador configurar os URLs. A existência de uma integração registada na API não comprova conectividade com um serviço externo.
