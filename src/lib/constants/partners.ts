export const PARTNERS_SECTION = {
  TITLE: "Parceiros e Clientes.",
  OPENS_IN_NEW_TAB: "abre em nova aba",
} as const;

export const PARTNER_LOGO_RULES = {
  ACCEPTED_TYPES: ["image/png", "image/jpeg", "image/webp"],
  ACCEPT_ATTRIBUTE: "image/png,image/jpeg,image/webp",
  MAX_BYTES: 2 * 1024 * 1024,
  MAX_LABEL: "2 MB",
} as const;

export const PARTNER_FIELD_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 120,
  LINK_MAX: 2048,
} as const;

export const PARTNERS_ADMIN = {
  TITLE: "Parceiros",
  SUBTITLE: "Logos e links exibidos na seção Parceiros da home.",
  NEW: "Novo parceiro",
  EDIT: "Editar parceiro",
  BACK: "Voltar",
  SAVE: "Salvar",
  SAVING: "Salvando...",
  EMPTY: "Nenhum parceiro cadastrado.",
  LOADING: "Carregando parceiros...",
  FIELDS: {
    NAME: "Nome",
    LINK: "Link de redirecionamento",
    LINK_HINT: "Site, WhatsApp (https://wa.me/...) ou Instagram.",
    LOGO: "Logo",
    LOGO_HINT: `PNG, JPEG ou WebP, até ${PARTNER_LOGO_RULES.MAX_LABEL}. A home exibe a logo sem cor e um pouco apagada; no hover ela fica com opacidade total.`,
    LOGO_KEEP: "Deixe em branco para manter a logo atual.",
    ORDER: "Ordem de exibição",
    ACTIVE: "Exibir na home",
  },
  COLUMNS: {
    LOGO: "Logo",
    NAME: "Nome",
    LINK: "Link",
    ORDER: "Ordem",
    STATUS: "Status",
    ACTIONS: "Ações",
  },
  STATUS: { ACTIVE: "Ativo", INACTIVE: "Inativo" },
  ACTIONS: {
    EDIT: "Editar",
    DELETE: "Excluir",
    ACTIVATE: "Ativar",
    DEACTIVATE: "Desativar",
  },
  DELETE_DIALOG: {
    TITLE: "Excluir parceiro?",
    DESCRIPTION: "A logo e o link serão removidos da home. Essa ação não pode ser desfeita.",
    CANCEL: "Cancelar",
    CONFIRM: "Excluir",
  },
  TOASTS: {
    CREATED: "Parceiro criado com sucesso!",
    UPDATED: "Parceiro atualizado com sucesso!",
    DELETED: "Parceiro excluído com sucesso!",
  },
  ERRORS: {
    NAME_MIN: `Nome deve ter ao menos ${PARTNER_FIELD_LIMITS.NAME_MIN} caracteres`,
    NAME_MAX: `Nome deve ter no máximo ${PARTNER_FIELD_LIMITS.NAME_MAX} caracteres`,
    LINK_INVALID: "Informe uma URL completa começando com https://",
    LINK_MAX: "URL muito longa",
    LOGO_REQUIRED: "Envie a logo do parceiro",
    LOGO_TYPE: "A logo deve ser PNG, JPEG ou WebP",
    LOGO_SIZE: `A logo deve ter até ${PARTNER_LOGO_RULES.MAX_LABEL}`,
    ORDER_INVALID: "Use um número inteiro maior ou igual a zero",
  },
} as const;
