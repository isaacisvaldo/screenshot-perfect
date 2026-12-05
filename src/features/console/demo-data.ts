import type { LucideIcon } from "lucide-react";
import {
  Activity,
  AppWindow,
  Archive,
  BellRing,
  BookOpenText,
  Boxes,
  Building2,
  ChartNoAxesCombined,
  CircleHelp,
  ClipboardList,
  Command,
  FileKey,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  Network,
  Radio,
  ScrollText,
  Settings2,
  ShieldAlert,
  ShieldCheck,
  UsersRound,
} from "lucide-react";

export type NavPath =
  | "/app"
  | "/app/organizations"
  | "/app/projects"
  | "/app/environments"
  | "/app/secrets"
  | "/app/keys"
  | "/app/access"
  | "/app/identities"
  | "/app/requests"
  | "/app/audit"
  | "/app/security"
  | "/app/integrations"
  | "/app/cli"
  | "/app/settings";

export type NavItem = { label: string; path: NavPath; icon: LucideIcon };

export const navGroups: { label: string; items: NavItem[] }[] = [
  {
    label: "Workspace",
    items: [
      { label: "Visão geral", path: "/app", icon: ChartNoAxesCombined },
      { label: "Organizações", path: "/app/organizations", icon: Building2 },
      { label: "Projectos", path: "/app/projects", icon: Boxes },
      { label: "Ambientes", path: "/app/environments", icon: AppWindow },
    ],
  },
  {
    label: "Security",
    items: [
      { label: "Segredos", path: "/app/secrets", icon: LockKeyhole },
      { label: "Chaves", path: "/app/keys", icon: KeyRound },
      { label: "Acessos", path: "/app/access", icon: UsersRound },
      { label: "Identidades", path: "/app/identities", icon: Fingerprint },
      { label: "Pedidos", path: "/app/requests", icon: BellRing },
      { label: "Security Center", path: "/app/security", icon: ShieldCheck },
      { label: "Auditoria", path: "/app/audit", icon: ScrollText },
    ],
  },
  {
    label: "Resources",
    items: [
      { label: "Integrações", path: "/app/integrations", icon: Network },
      { label: "Keyora CLI", path: "/app/cli", icon: Command },
      { label: "Definições", path: "/app/settings", icon: Settings2 },
    ],
  },
];

export type Metric = {
  label: string;
  value: string;
  note: string;
  icon: LucideIcon;
  accent: "green" | "amber" | "neutral";
};

export const dashboardMetrics: Metric[] = [
  { label: "Segredos protegidos", value: "128", note: "em 6 projectos", icon: LockKeyhole, accent: "green" },
  { label: "Chaves activas", value: "08", note: "2 rodam esta semana", icon: KeyRound, accent: "amber" },
  { label: "Identidades de máquina", value: "12", note: "3 acessaram hoje", icon: Fingerprint, accent: "neutral" },
  { label: "Pedidos pendentes", value: "03", note: "aguardam aprovação", icon: BellRing, accent: "amber" },
];

export const accessActivity = [
  { day: "Seg", granted: 240, denied: 18 },
  { day: "Ter", granted: 310, denied: 12 },
  { day: "Qua", granted: 275, denied: 24 },
  { day: "Qui", granted: 390, denied: 15 },
  { day: "Sex", granted: 344, denied: 20 },
  { day: "Sáb", granted: 180, denied: 8 },
  { day: "Dom", granted: 120, denied: 10 },
];

export const environmentShare = [
  { name: "DEV", value: 38, fill: "var(--chart-1)" },
  { name: "STAGING", value: 26, fill: "var(--chart-2)" },
  { name: "PRD", value: 21, fill: "var(--chart-3)" },
  { name: "LOCAL", value: 15, fill: "var(--chart-4)" },
];

export const projects = [
  { name: "auth-service", description: "Autenticação e sessões de utilizador", owner: "Equipa Platform", environments: "DEV · STAGING · PRD", secrets: "24", activity: "há 4 min", status: "Activo" },
  { name: "payment-service", description: "Pagamentos e processamento", owner: "Equipa Payments", environments: "DEV · HML · PRD", secrets: "18", activity: "há 12 min", status: "Activo" },
  { name: "notification-service", description: "Entrega de notificações", owner: "Equipa Platform", environments: "LOCAL · DEV · PRD", secrets: "16", activity: "há 1 h", status: "Activo" },
  { name: "finance-service", description: "Serviços financeiros internos", owner: "Equipa Finance", environments: "DEV · TEST · PRD", secrets: "31", activity: "há 3 h", status: "Activo" },
  { name: "inventory-service", description: "Gestão de inventário", owner: "Equipa Commerce", environments: "DEV · STAGING", secrets: "12", activity: "ontem", status: "Pausado" },
  { name: "academic-management-api", description: "API de gestão académica", owner: "Equipa Platform", environments: "DEV · HML", secrets: "27", activity: "ontem", status: "Activo" },
];

export const demoSecrets = [
  { id: "s-1", name: "DATABASE_URL", type: "Database credential", environment: "PRD", project: "auth-service", updated: "há 8 min", owner: "M. Santos", value: "demo://database-not-a-credential" },
  { id: "s-2", name: "STRIPE_API_KEY", type: "API key", environment: "DEV", project: "payment-service", updated: "há 1 h", owner: "A. Costa", value: "demo_key_not_valid_123456" },
  { id: "s-3", name: "JWT_SIGNING_KEY", type: "Private key", environment: "STAGING", project: "auth-service", updated: "ontem", owner: "R. Lima", value: "demo-signing-material-not-real" },
  { id: "s-4", name: "SMTP_PASSWORD", type: "Password", environment: "PRD", project: "notification-service", updated: "há 2 dias", owner: "J. Duarte", value: "not-a-real-password-demo" },
  { id: "s-5", name: "REDIS_URL", type: "Environment variable", environment: "DEV", project: "finance-service", updated: "há 3 dias", owner: "C. Rocha", value: "redis://example.invalid:6379" },
  { id: "s-6", name: "SENTRY_DSN", type: "Generic secret", environment: "HML", project: "inventory-service", updated: "há 5 dias", owner: "M. Santos", value: "https://example.invalid/demo-dsn" },
];

export const environmentDiff = [
  { name: "DATABASE_URL", dev: "Presente", staging: "Presente", production: "Presente", state: "Em todos" },
  { name: "PAYMENT_PROVIDER_KEY", dev: "Presente", staging: "Em falta", production: "Presente", state: "Em falta em STAGING" },
  { name: "QUEUE_ENDPOINT", dev: "Presente", staging: "Presente", production: "Adicional", state: "Diferença" },
  { name: "SESSION_TTL", dev: "Desactualizada", staging: "Presente", production: "Presente", state: "Desactualizada em DEV" },
];

export const accessChart = [
  { day: "Seg", accesses: 112 }, { day: "Ter", accesses: 148 }, { day: "Qua", accesses: 132 },
  { day: "Qui", accesses: 176 }, { day: "Sex", accesses: 164 }, { day: "Sáb", accesses: 81 }, { day: "Dom", accesses: 62 },
];

export const auditEvents = [
  { actor: "miguel.santos", type: "Developer", action: "Segredo revelado", resource: "DATABASE_URL", scope: "auth-service / PRD", result: "Permitido", time: "Hoje, 10:42" },
  { actor: "ci-deploy-prod", type: "Machine identity", action: "Consulta de configuração", resource: "18 segredos", scope: "payment-service / PRD", result: "Permitido", time: "Hoje, 10:37" },
  { actor: "ana.costa", type: "Developer", action: "Pedido de acesso", resource: "STAGING", scope: "finance-service", result: "Pendente", time: "Hoje, 10:14" },
  { actor: "unknown-host", type: "Não reconhecido", action: "Autenticação", resource: "keyora login", scope: "Workspace", result: "Bloqueado", time: "Hoje, 09:56" },
  { actor: "pipeline-github", type: "Machine identity", action: "Execução CLI", resource: "keyora run", scope: "auth-service / DEV", result: "Permitido", time: "Hoje, 09:28" },
  { actor: "rui.lima", type: "Developer", action: "Rotação solicitada", resource: "JWT_SIGNING_KEY", scope: "auth-service / STAGING", result: "Em análise", time: "Hoje, 08:51" },
];

export const permissionMatrix = [
  { role: "PLATFORM_ADMIN", metadata: "Total", reveal: "Total", edit: "Total", keys: "Total", audit: "Total" },
  { role: "ORGANIZATION_OWNER", metadata: "Total", reveal: "Concedido", edit: "Total", keys: "Total", audit: "Total" },
  { role: "SECURITY_ADMIN", metadata: "Total", reveal: "Aprovado", edit: "Limitado", keys: "Total", audit: "Total" },
  { role: "PROJECT_ADMIN", metadata: "Projecto", reveal: "Concedido", edit: "Projecto", keys: "Projecto", audit: "Projecto" },
  { role: "DEVOPS", metadata: "Projecto", reveal: "Ambiente", edit: "Projecto", keys: "Leitura", audit: "Limitado" },
  { role: "DEVELOPER", metadata: "Projecto", reveal: "CLI autorizado", edit: "Solicitado", keys: "Sem acesso", audit: "Sem acesso" },
  { role: "AUDITOR", metadata: "Total", reveal: "Sem acesso", edit: "Sem acesso", keys: "Leitura", audit: "Total" },
  { role: "READ_ONLY", metadata: "Leitura", reveal: "Sem acesso", edit: "Sem acesso", keys: "Sem acesso", audit: "Sem acesso" },
];

export type DomainPageConfig = {
  title: string;
  eyebrow: string;
  description: string;
  columns: string[];
  rows: Record<string, string>[];
  actionLabel?: string;
  demoNote?: string;
};

export const domainPages: Record<string, DomainPageConfig> = {
  organizations: {
    title: "Organizações", eyebrow: "Workspace", description: "Gira organizações, membros e equipas com visibilidade sobre cada âmbito.", actionLabel: "Nova organização",
    columns: ["Organização", "Membros", "Projectos", "Responsável", "Estado"],
    rows: [
      { Organização: "Acme Engineering", Membros: "18", Projectos: "6", Responsável: "M. Santos", Estado: "Activa" },
      { Organização: "Research Lab", Membros: "7", Projectos: "2", Responsável: "A. Costa", Estado: "Activa" },
    ],
  },
  keys: {
    title: "Chaves criptográficas", eyebrow: "Key management", description: "Acompanhe providers, versões e calendários de rotação. Material criptográfico nunca é exibido.", actionLabel: "Registar chave",
    columns: ["Identificador", "Provider", "Algoritmo", "Âmbito", "Próxima rotação", "Estado"],
    rows: [
      { Identificador: "key_auth_prd_01", Provider: "Local Development", Algoritmo: "AES-256-GCM", Âmbito: "auth-service · PRD", "Próxima rotação": "Em 12 dias", Estado: "Activa" },
      { Identificador: "key_payment_dev", Provider: "Local Development", Algoritmo: "AES-256-GCM", Âmbito: "payment-service · DEV", "Próxima rotação": "Em 27 dias", Estado: "Activa" },
      { Identificador: "key_finance_stg", Provider: "AWS KMS · planeado", Algoritmo: "—", Âmbito: "finance-service · STAGING", "Próxima rotação": "—", Estado: "Não configurada" },
    ],
  },
  identities: {
    title: "Machine identities", eyebrow: "Non-human access", description: "Credenciais de workloads com scopes explícitos, validade limitada e histórico rastreável.", actionLabel: "Nova identidade",
    columns: ["Identidade", "Tipo", "Âmbito", "Último acesso", "Expira", "Estado"],
    rows: [
      { Identidade: "ci-deploy-prod", Tipo: "GitHub Actions · planeado", Âmbito: "payment-service / PRD", "Último acesso": "Hoje, 10:37", Expira: "em 24 dias", Estado: "Activa" },
      { Identidade: "pipeline-github", Tipo: "OIDC · planeado", Âmbito: "auth-service / DEV", "Último acesso": "Hoje, 09:28", Expira: "em 58 dias", Estado: "Activa" },
      { Identidade: "legacy-worker", Tipo: "Service account", Âmbito: "finance-service / TEST", "Último acesso": "há 47 dias", Expira: "expirada", Estado: "Inactiva" },
    ],
  },
};

export const integrations = [
  { name: "AWS", category: "Cloud", description: "KMS e identidade AWS IAM", status: "Planeada", icon: Archive },
  { name: "GitHub", category: "CI/CD", description: "Pipelines e workload identity", status: "Planeada", icon: Boxes },
  { name: "GitLab", category: "CI/CD", description: "Pipelines e tokens de job", status: "Planeada", icon: ClipboardList },
  { name: "Docker", category: "Containers", description: "Injecção segura em runtime", status: "Planeada", icon: AppWindow },
  { name: "Kubernetes", category: "Containers", description: "Workload identity e operadores", status: "Futura", icon: Radio },
  { name: "Keycloak", category: "Identidade", description: "Autenticação OIDC configurável", status: "Planeada", icon: ShieldCheck },
  { name: "Webhooks", category: "Events", description: "Notificações de eventos", status: "Planeada", icon: Activity },
  { name: "OpenBao", category: "Key management", description: "Provider criptográfico externo", status: "Futura", icon: FileKey },
];

export const recentEvents = [
  { icon: ShieldCheck, title: "Consulta autorizada", detail: "ci-deploy-prod · payment-service / PRD", time: "há 3 min", tone: "green" },
  { icon: ShieldAlert, title: "Tentativa bloqueada", detail: "Host desconhecido · keyora login", time: "há 11 min", tone: "amber" },
  { icon: KeyRound, title: "Rotação agendada", detail: "key_auth_prd_01 · auth-service", time: "há 26 min", tone: "neutral" },
  { icon: CircleHelp, title: "Pedido criado", detail: "Acesso temporário · finance-service", time: "há 38 min", tone: "neutral" },
  { icon: BookOpenText, title: "Variável comparada", detail: "STAGING ↔ PRD · payment-service", time: "há 55 min", tone: "green" },
];