import React, { useState, useEffect } from 'react';
import ProductCard from './ProductCard';
import Filter from './Filter';
import productApi from '../../api/productApi';
import { useSearchParams } from 'react-router-dom';

const ProductList = () => {
  const [allProducts, setAllProducts] = useState([]); // Lưu dữ liệu gốc
  const [filteredProducts, setFilteredProducts] = useState([]); // Dữ liệu sau khi lọc
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  // States dành cho bộ lọc
  const [selectedSport, setSelectedSport] = useState(searchParams.get('sport') || null);
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('cat') || null);
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [selectedPrice, setSelectedPrice] = useState(null);

  // States dành cho phân trang
  const [currentPage, setCurrentPage] = useState(1);
  const productsPerPage = 12;

  // Đồng bộ URL với state
  useEffect(() => {
    const sport = searchParams.get('sport');
    const cat = searchParams.get('cat');
    setSelectedSport(sport);
    setSelectedCategory(cat);
  }, [searchParams]);

  // Khi state thay đổi, cập nhật URL
  const handleSetCategory = (cat) => {
    if (cat) searchParams.set('cat', cat);
    else searchParams.delete('cat');
    setSearchParams(searchParams);
    setSelectedCategory(cat);
  };

  const handleSetSport = (sport) => {
    if (sport) searchParams.set('sport', sport);
    else searchParams.delete('sport');
    setSearchParams(searchParams);
    setSelectedSport(sport);
  };

  // 1. Fetch data từ Server 1 lần duy nhất
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const res = await productApi.getAll();
        setAllProducts(res.data);
        setFilteredProducts(res.data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    loadData();
  }, []);

  // 2. Logic lọc tổng hợp (Multi-filter)
  useEffect(() => {
    let result = [...allProducts];

    // Lọc theo Thương hiệu (Brand)
    if (selectedSport) {
      result = result.filter(p => p.sport === selectedSport);
    }

    // Lọc theo Loại sản phẩm (Category)
    if (selectedCategory) {
      result = result.filter(p => p.category?.name === selectedCategory);
    }

    // Lọc theo Dòng máy (Giả sử name sản phẩm có chứa tên brand)
    if (selectedBrand) {
      result = result.filter(p => p.name.toLowerCase().includes(selectedBrand.toLowerCase()));
    }

    // Lọc theo Giá công nghệ
    if (selectedPrice) {
      if (selectedPrice === 'under10') result = result.filter(p => p.price < 10000000);
      if (selectedPrice === '10to30') result = result.filter(p => p.price >= 10000000 && p.price <= 30000000);
      if (selectedPrice === 'above30') result = result.filter(p => p.price > 30000000);
    }

    // Sắp xếp sản phẩm theo số lượng đã bán (soldQuantity) giảm dần
    result.sort((a, b) => (b.soldQuantity || 0) - (a.soldQuantity || 0));

    setFilteredProducts(result);
    setCurrentPage(1); // Reset về trang 1 khi filter thay đổi
  }, [selectedSport, selectedCategory, selectedBrand, selectedPrice, allProducts]);

  // Tính toán sản phẩm cho trang hiện tại
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  const paginate = (pageNumber) => {
    setCurrentPage(pageNumber);
    // Cuộn lên đầu trang danh sách sản phẩm (tùy chọn)
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (loading) return <div className="text-center py-20 font-medium italic text-2xl animate-pulse text-gray-500">Đang tải dữ liệu...</div>;

  return (
    <div className="container mx-auto px-4 lg:px-8 py-6">
      <div className="flex flex-col lg:flex-row gap-6">
        <aside className="w-full lg:w-[250px] flex-shrink-0">
          <Filter
            selectedSport={selectedSport} setSelectedSport={handleSetSport}
            selectedCategory={selectedCategory} setSelectedCategory={handleSetCategory}
            selectedBrand={selectedBrand} setSelectedBrand={setSelectedBrand}
            selectedPrice={selectedPrice} setSelectedPrice={setSelectedPrice}
          />
        </aside>

        <main className="flex-grow min-w-0">
          <div className="mb-4 flex justify-between items-center bg-white p-4 rounded-sm shadow-sm">
            <div>
              <h2 className="text-lg font-medium text-gray-800">Gợi ý hôm nay</h2>
            </div>
            <div>
              <p className="text-[#9333ea] text-sm font-medium">Tìm thấy {filteredProducts.length} sản phẩm</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
            {currentProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {filteredProducts.length > 0 && totalPages > 1 && (
            <div className="mt-10 flex justify-center items-center gap-2">
              <button
                onClick={() => paginate(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1.5 border border-gray-200 bg-white rounded-sm text-gray-500 hover:border-[#9333ea] hover:text-[#9333ea] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
              </button>
              
              {[...Array(totalPages)].map((_, index) => (
                <button
                  key={index}
                  onClick={() => paginate(index + 1)}
                  className={`min-w-10 h-9 px-2 rounded-sm font-medium flex items-center justify-center transition-all ${
                    currentPage === index + 1
                      ? 'bg-[#9333ea] text-white shadow-sm border border-[#9333ea]'
                      : 'bg-white border border-transparent text-gray-500 hover:border-[#9333ea] hover:text-[#9333ea]'
                  }`}
                >
                  {index + 1}
                </button>
              ))}

              <button
                onClick={() => paginate(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 border border-gray-200 bg-white rounded-sm text-gray-500 hover:border-[#9333ea] hover:text-[#9333ea] disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
              </button>
            </div>
          )}

          {filteredProducts.length === 0 && (
            <div className="text-center py-20 bg-white rounded-sm shadow-sm flex flex-col items-center justify-center mt-4">
              <svg className="w-16 h-16 text-gray-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-gray-500 font-medium">Không tìm thấy sản phẩm nào phù hợp</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ProductList;
