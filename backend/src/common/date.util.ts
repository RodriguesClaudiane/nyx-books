/**
 * Data de hoje (YYYY-MM-DD) no fuso configurado em APP_TIMEZONE.
 * Usada para definir a data padrão de empréstimo/devolução e para saber se um
 * empréstimo está atrasado, sem depender do fuso do servidor ou do banco.
 */
export function today(): string {
  const timeZone = process.env.APP_TIMEZONE || 'America/Sao_Paulo';
  // O locale sv-SE formata datas como YYYY-MM-DD.
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}
