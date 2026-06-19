export const adminValido = {
  email: process.env.ADMIN_EMAIL || 'admin@gestortintas.com',
  senha: process.env.ADMIN_SENHA || 'admin',
};

export const usuarioInvalido = {
  email: 'usuario.falso@gestortintas.com',
  senha: 'senha-incorreta',
};

// Utilitário para gerar e-mails únicos quando formos testar a criação de utilizadores
export function gerarEmailUnico(prefixo = 'qa') {
  const timestamp = Date.now();
  return `${prefixo}.${timestamp}@gestortintas.com`;
}