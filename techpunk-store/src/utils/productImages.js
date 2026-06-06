const productImageMap = [
  {
    match: ['airpods'],
    url: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?q=80&w=900&auto=format&fit=crop',
  },
  {
    match: ['macbook'],
    url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?q=80&w=900&auto=format&fit=crop',
  },
  {
    match: ['iphone'],
    url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=900&auto=format&fit=crop',
  },
  {
    match: ['galaxy s24', 'galaxy z fold'],
    url: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?q=80&w=900&auto=format&fit=crop',
  },
  {
    match: ['galaxy buds', 'tai nghe', 'sony wh', 'sony wf'],
    url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=900&auto=format&fit=crop',
  },
  {
    match: ['chuot', 'mouse', 'deathadder', 'basilisk', 'harpe'],
    url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?q=80&w=900&auto=format&fit=crop',
  },
  {
    match: ['ban phim', 'keyboard', 'blackwidow', 'huntsman', 'azoth'],
    url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?q=80&w=900&auto=format&fit=crop',
  },
  {
    match: ['playstation', 'ps5'],
    url: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?q=80&w=900&auto=format&fit=crop',
  },
  {
    match: ['watch'],
    url: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?q=80&w=900&auto=format&fit=crop',
  },
  {
    match: ['odyssey', 'man hinh'],
    url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=900&auto=format&fit=crop',
  },
  {
    match: ['loa', 'soundbar'],
    url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?q=80&w=900&auto=format&fit=crop',
  },
];

const normalizeText = (value = '') =>
  value
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export const getProductImageUrl = (product) => {
  const name = normalizeText(product?.name);
  const override = productImageMap.find((item) =>
    item.match.some((keyword) => name.includes(normalizeText(keyword)))
  );

  return (
    override?.url ||
    product?.imageUrl ||
    'https://images.unsplash.com/photo-1550009158-9ebf69173e03?q=80&w=900&auto=format&fit=crop'
  );
};
