// Formatting shared by every view: money in GBP, discounts, check times in UK time, and HTML escaping.

export const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function gbp(amount) {
  const pence = Number.isInteger(amount) ? 0 : 2;
  return '£' + amount.toLocaleString('en-GB', { minimumFractionDigits: pence, maximumFractionDigits: pence });
}

export const percentOff = (deal) => Math.round((1 - deal.price / deal.usual) * 100);

export const saving = (deal) => Math.round((deal.usual - deal.price) * 100) / 100;

const ukTime = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
});
const ukTimeOnly = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London', hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
});
const ukDay = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', day: 'numeric', month: 'long', year: 'numeric' });

/** "27 Nov, 10:41 GMT" */
export const checkedAt = (iso) => ukTime.format(new Date(iso));
/** "10:41 GMT" */
export const checkedTime = (iso) => ukTimeOnly.format(new Date(iso));
/** "27 November 2026" */
export const longDay = (iso) => ukDay.format(new Date(iso));
