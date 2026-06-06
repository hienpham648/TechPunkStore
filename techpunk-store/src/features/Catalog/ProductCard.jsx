import React, { useState } from 'react';
import { useCart } from '../Cart/CartContext';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getProductVariantOptions, getVariantPrice } from '../../utils/productVariants';
import { getProductImageUrl } from '../../utils/productImages';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const variantOptions = getProductVariantOptions(product);
  const requiresVariant = variantOptions.length > 0;
  const [selectedVariant, setSelectedVariant] = useState(
    requiresVariant ? variantOptions[0].value : null
  );
  const selectedPrice = getVariantPrice(product, selectedVariant);
  const productImageUrl = getProductImageUrl(product);

  const handleAddToCart = () => {
    if (requiresVariant && !selectedVariant) {
      toast.error('Vui lòng chọn cấu hình trước khi mua!');
      return;
    }

    addToCart(
      { ...product, price: selectedPrice },
      requiresVariant ? selectedVariant : 'Standard'
    );
  };

  return (
    <div className="group flex h-full flex-col overflow-hidden rounded-md border border-gray-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#9333ea] hover:shadow-lg">
      <Link
        to={`/product/${product.id}`}
        className="relative block h-[220px] cursor-pointer overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100"
      >
        <img
          src={productImageUrl}
          alt={product.name}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-contain object-center p-4 transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
        <div className="absolute left-0 top-2 flex flex-col gap-1">
          {product.sport && (
            <span className="flex items-center rounded-r-md bg-[#9333ea] px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
              MALL - {product.sport}
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-grow flex-col p-4">
        <Link to={`/product/${product.id}`}>
          <h3 className="mb-4 min-h-10 text-center text-sm font-semibold leading-5 text-gray-800 line-clamp-2 transition-colors group-hover:text-[#9333ea]">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto flex flex-col">
          <div className="mb-3 flex items-end justify-between gap-3">
            <span className="text-xl font-semibold leading-none text-[#9333ea]">
              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedPrice)}
            </span>
            <span className="whitespace-nowrap text-xs text-gray-500">
              Đã bán {product.soldQuantity || 0}
            </span>
          </div>

          <div className="mb-3 min-h-[52px]">
            {requiresVariant && (
              <>
              <p className="mb-1.5 text-[10px] text-gray-400">Cấu hình:</p>
              <div className="flex min-h-7 flex-wrap gap-1.5">
                {variantOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setSelectedVariant(option.value)}
                    className={`rounded-md border px-2.5 py-1.5 text-[10px] transition ${
                      selectedVariant === option.value
                        ? 'border-[#9333ea] bg-[#9333ea]/10 text-[#9333ea]'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-[#9333ea]'
                    }`}
                  >
                    {option.value}
                  </button>
                ))}
              </div>
              </>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            className="mt-2 w-full rounded-md bg-[#9333ea] py-2.5 text-sm font-semibold text-white transition hover:bg-[#7e22ce] active:scale-95"
          >
            THÊM VÀO GIỎ
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
