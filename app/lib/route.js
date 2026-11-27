// Hash routes, with the list's filters kept in the address so a filtered view can be linked and reloaded:
//   #/?q=sony&cat=Headphones&store=Amazon&off=30&v=new-low,strong&sort=off   the deal list
//   #/deal/<id>                                                              one deal

export const emptyFilters = () => ({ q: '', category: '', stores: [], minOff: 0, verdicts: [], sort: 'best' });

export function parseRoute(hash) {
  const deal = hash.match(/^#\/deal\/([^/?]+)/);
  if (deal) return { view: 'deal', id: decodeURIComponent(deal[1]) };
  const params = new URLSearchParams(hash.split('?')[1] || '');
  const list = (key) => (params.get(key) || '').split(',').filter(Boolean);
  return {
    view: 'list',
    filters: {
      q: params.get('q') || '',
      category: params.get('cat') || '',
      stores: list('store'),
      minOff: Number(params.get('off')) || 0,
      verdicts: list('v'),
      sort: params.get('sort') || 'best',
    },
  };
}

export function listHash(f) {
  const params = new URLSearchParams();
  if (f.q) params.set('q', f.q);
  if (f.category) params.set('cat', f.category);
  if (f.stores.length) params.set('store', f.stores.join(','));
  if (f.minOff) params.set('off', String(f.minOff));
  if (f.verdicts.length) params.set('v', f.verdicts.join(','));
  if (f.sort && f.sort !== 'best') params.set('sort', f.sort);
  const query = params.toString();
  return query ? `#/?${query}` : '#/';
}

export const dealHash = (id) => `#/deal/${encodeURIComponent(id)}`;
