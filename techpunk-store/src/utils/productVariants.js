const normalizeText = (value = '') =>
  value
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

export const getProductVariantOptions = (product) => {
  const backendVariants = Array.isArray(product?.variants) ? product.variants : [];

  if (backendVariants.length > 0) {
    return backendVariants.map((variant) => ({
      id: variant.id,
      label: variant.name || variant.value,
      value: variant.value || variant.name,
      priceDelta: Number(variant.priceDelta ?? variant.price_delta ?? 0),
      stock: variant.stock,
    }));
  }

  const name = normalizeText(product?.name);
  const categoryName = normalizeText(product?.category?.name);
  const categoryId = product?.category?.id;

  const isLaptop =
    categoryId === 1 ||
    categoryName.includes('laptop') ||
    name.includes('laptop') ||
    name.includes('macbook') ||
    name.includes('zenbook') ||
    name.includes('rog zephyrus');

  const isPhone =
    categoryId === 2 ||
    categoryName.includes('dien thoai') ||
    name.includes('iphone') ||
    name.includes('phone') ||
    name.includes('galaxy s') ||
    name.includes('galaxy z') ||
    name.includes('rog phone');

  if (isLaptop) {
    return [
      { label: '16GB / 512GB', value: '16G/512G', priceDelta: 0 },
      { label: '32GB / 1TB', value: '32G/1T', priceDelta: 8000000 },
    ];
  }

  if (isPhone) {
    return [
      { label: '128GB', value: '128GB', priceDelta: 0 },
      { label: '256GB', value: '256GB', priceDelta: 2500000 },
      { label: '512GB', value: '512GB', priceDelta: 6000000 },
    ];
  }

  return [];
};

export const getVariantPrice = (product, selectedVariantValue) => {
  const basePrice = Number(product?.price || 0);
  const option = getProductVariantOptions(product).find(
    (variant) => variant.value === selectedVariantValue
  );

  return basePrice + (option?.priceDelta || 0);
};

export const formatVariantPriceDelta = (priceDelta) => {
  if (!priceDelta) return 'Giá gốc';
  return `+${new Intl.NumberFormat('vi-VN').format(priceDelta)}đ`;
};
