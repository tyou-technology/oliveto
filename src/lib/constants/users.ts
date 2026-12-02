import { Role } from "@/lib/types/api.types";

export const USER_FIELD_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 120,
  PASSWORD_MIN: 8,
} as const;

/** Mirrors the API: real PNG/JPEG/WebP up to 2 MB, stored as a 256×256 square. */
export const USER_AVATAR_RULES = {
  ACCEPTED_TYPES: ["image/png", "image/jpeg", "image/webp"] as readonly string[],
  ACCEPT_ATTRIBUTE: "image/png,image/jpeg,image/webp",
  MAX_BYTES: 2 * 1024 * 1024,
  MAX_LABEL: "2 MB",
} as const;

/** The panel lists everyone in one page; the API caps `limit` at 100. */
export const USERS_LIST_LIMIT = 100;

export const ROLE_LABELS: Readonly<Record<Role, string>> = {
  [Role.SUPER_ADMIN]: "Super admin",
  [Role.ADMIN]: "Administrador",
  [Role.EDITOR]: "Editor",
  [Role.USER]: "Usuário",
};

export const USERS_ADMIN = {
  TITLE: "Usuários",
  SUBTITLE: "Contas com acesso ao painel administrativo.",
  NEW: "Novo usuário",
  EDIT: "Editar usuário",
  BACK: "Voltar",
  SAVE: "Salvar",
  SAVING: "Salvando...",
  EMPTY: "Nenhum usuário cadastrado.",
  LOADING: "Carregando usuários...",
  LOAD_ERROR: "Não foi possível carregar os usuários.",
  YOU: "você",
  RESTRICTED: {
    TITLE: "Acesso restrito",
    DESCRIPTION: "Somente administradores podem gerenciar usuários.",
  },
  FIELDS: {
    NAME: "Nome",
    EMAIL: "E-mail",
    ROLE: "Perfil de acesso",
    ROLE_OWN_HINT: "Você não pode alterar o seu próprio perfil.",
    AVATAR: "Foto (opcional)",
    AVATAR_HINT: `PNG, JPEG ou WebP, até ${USER_AVATAR_RULES.MAX_LABEL}. A foto é recortada em quadrado; sem foto, aparecem as iniciais.`,
    AVATAR_REMOVE: "Remover foto",
    AVATAR_REMOVE_ARIA: "Remover a foto do usuário",
    AVATAR_WILL_REMOVE: "A foto será removida ao salvar.",
    PASSWORD: "Senha inicial",
    PASSWORD_NEW: "Nova senha",
    PASSWORD_CONFIRM: "Confirme a senha",
    PASSWORD_HINT: `Mínimo de ${USER_FIELD_LIMITS.PASSWORD_MIN} caracteres.`,
  },
  GENERATOR: {
    GENERATE: "Gerar senha",
    GENERATE_ARIA: "Gerar uma senha forte aleatória e preencher os campos de senha",
    GENERATED: "Senha gerada",
    HINT: "Copie e repasse para a pessoa por um canal seguro. Ela não aparece de novo depois de salvar.",
    COPY: "Copiar",
    COPY_ARIA: "Copiar a senha gerada",
    COPIED: "Senha copiada!",
    COPY_ERROR: "Não foi possível copiar. Selecione a senha e copie manualmente.",
  },
  COLUMNS: {
    USER: "Usuário",
    EMAIL: "E-mail",
    ROLE: "Perfil",
    CREATED_AT: "Criado em",
    ACTIONS: "Ações",
  },
  ACTIONS: {
    EDIT: "Editar",
    CHANGE_PASSWORD: "Alterar senha",
    NO_PERMISSION: "Sem permissão para este usuário",
  },
  PASSWORD_DIALOG: {
    TITLE: "Alterar senha de",
    DESCRIPTION: "A pessoa precisará entrar de novo com a nova senha; as sessões abertas expiram em até 15 minutos.",
    OWN_DESCRIPTION: "Você será desconectado e precisará entrar de novo com a nova senha.",
    CANCEL: "Cancelar",
    CONFIRM: "Alterar senha",
  },
  TOASTS: {
    CREATED: "Usuário criado com sucesso!",
    UPDATED: "Usuário atualizado com sucesso!",
    PASSWORD_CHANGED: "Senha alterada com sucesso!",
  },
  ERRORS: {
    NAME_MIN: `Nome deve ter ao menos ${USER_FIELD_LIMITS.NAME_MIN} caracteres`,
    NAME_MAX: `Nome deve ter no máximo ${USER_FIELD_LIMITS.NAME_MAX} caracteres`,
    EMAIL_INVALID: "E-mail inválido",
    ROLE_REQUIRED: "Escolha um perfil",
    AVATAR_TYPE: "Envie uma imagem PNG, JPEG ou WebP",
    AVATAR_SIZE: `A foto deve ter no máximo ${USER_AVATAR_RULES.MAX_LABEL}`,
    PASSWORD_MIN: `A senha deve ter ao menos ${USER_FIELD_LIMITS.PASSWORD_MIN} caracteres`,
    PASSWORD_MISMATCH: "As senhas não coincidem",
  },
} as const;
