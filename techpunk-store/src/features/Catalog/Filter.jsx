import React from 'react';

const Filter = ({ selectedSport, setSelectedSport, selectedCategory, setSelectedCategory, selectedBrand, setSelectedBrand, selectedPrice, setSelectedPrice }) => {
  const sports = [
    { label: 'Apple', value: 'Apple' },
    { label: 'Samsung', value: 'Samsung' },
    { label: 'Sony', value: 'Sony' },
    { label: 'ASUS', value: 'ASUS' },
    { label: 'Razer', value: 'Razer' },
    { label: 'Logitech', value: 'Logitech' },
    { label: 'Microsoft', value: 'Microsoft' },
    { label: 'Nintendo', value: 'Nintendo' },
    { label: 'HyperX', value: 'HyperX' },
  ];

  const categories = [
    { label: 'Laptop', value: 'Laptop' },
    { label: 'Điện thoại', value: 'Điện thoại' },
    { label: 'Bàn phím', value: 'Bàn phím' },
    { label: 'Chuột', value: 'Chuột' },
    { label: 'Tai nghe', value: 'Tai nghe' },
    { label: 'Khác', value: 'Khác' }
  ];

  const brands = ['Apple', 'Samsung', 'Sony', 'ASUS', 'Razer', 'Logitech', 'Microsoft', 'Nintendo', 'HyperX', 'JBL'];

  const priceRanges = [
    { label: 'Dưới 10 triệu', value: 'under10' },
    { label: '10tr - 30 triệu', value: '10to30' },
    { label: 'Trên 30 triệu', value: 'above30' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4 text-gray-800 font-bold uppercase pb-2 border-b border-gray-200">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
        </svg>
        BỘ LỌC TÌM KIẾM
      </div>

      {/* 1. Thương hiệu */}
      <div className="pb-4 border-b border-gray-100">
        <h3 className="text-sm font-medium text-gray-800 mb-3">Thương hiệu</h3>
        <div className="space-y-2">
          <label className="flex items-center cursor-pointer group">
            <input type="radio" name="sport" className="hidden" checked={!selectedSport} onChange={() => setSelectedSport(null)} />
            <span className={`text-sm flex items-center gap-2 transition ${!selectedSport ? 'text-[#9333ea]' : 'text-gray-600 hover:text-[#9333ea]'}`}>
              {/* Checkbox icon */}
              <div className={`w-3.5 h-3.5 border rounded-sm flex items-center justify-center ${!selectedSport ? 'bg-[#9333ea] border-[#9333ea]' : 'border-gray-300 group-hover:border-[#9333ea]'}`}>
                {!selectedSport && <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
              </div>
              Tất cả hãng
            </span>
          </label>
          {sports.map((sport) => (
            <label key={sport.value} className="flex items-center cursor-pointer group">
              <input type="radio" name="sport" className="hidden" checked={selectedSport === sport.value} onChange={() => setSelectedSport(sport.value)} />
              <span className={`text-sm flex items-center gap-2 transition ${selectedSport === sport.value ? 'text-[#9333ea]' : 'text-gray-600 hover:text-[#9333ea]'}`}>
                <div className={`w-3.5 h-3.5 border rounded-sm flex items-center justify-center ${selectedSport === sport.value ? 'bg-[#9333ea] border-[#9333ea]' : 'border-gray-300 group-hover:border-[#9333ea]'}`}>
                  {selectedSport === sport.value && <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
                </div>
                {sport.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* 1b. Loại sản phẩm */}
      <div className="pb-4 border-b border-gray-100">
        <h3 className="text-sm font-medium text-gray-800 mb-3">Loại sản phẩm</h3>
        <div className="space-y-2">
          <label className="flex items-center cursor-pointer group">
            <input type="radio" name="cat" className="hidden" checked={!selectedCategory} onChange={() => setSelectedCategory(null)} />
            <span className={`text-sm flex items-center gap-2 transition ${!selectedCategory ? 'text-[#9333ea]' : 'text-gray-600 hover:text-[#9333ea]'}`}>
              <div className={`w-3.5 h-3.5 border rounded-sm flex items-center justify-center ${!selectedCategory ? 'bg-[#9333ea] border-[#9333ea]' : 'border-gray-300 group-hover:border-[#9333ea]'}`}>
                {!selectedCategory && <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
              </div>
              Tất cả loại
            </span>
          </label>
          {categories.map((cat) => (
            <label key={cat.value} className="flex items-center cursor-pointer group">
              <input type="radio" name="cat" className="hidden" checked={selectedCategory === cat.value} onChange={() => setSelectedCategory(cat.value)} />
              <span className={`text-sm flex items-center gap-2 transition ${selectedCategory === cat.value ? 'text-[#9333ea]' : 'text-gray-600 hover:text-[#9333ea]'}`}>
                <div className={`w-3.5 h-3.5 border rounded-sm flex items-center justify-center ${selectedCategory === cat.value ? 'bg-[#9333ea] border-[#9333ea]' : 'border-gray-300 group-hover:border-[#9333ea]'}`}>
                  {selectedCategory === cat.value && <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
                </div>
                {cat.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* 2. Dòng hot */}
      <div className="pb-4 border-b border-gray-100">
        <h3 className="text-sm font-medium text-gray-800 mb-3">Thương hiệu nổi bật</h3>
        <div className="flex flex-wrap gap-2">
          {brands.map((brand) => (
            <button 
              key={brand}
              onClick={() => setSelectedBrand(selectedBrand === brand ? null : brand)}
              className={`px-3 py-1 rounded-sm text-xs border transition ${selectedBrand === brand ? 'bg-white text-[#9333ea] border-[#9333ea]' : 'bg-white border-gray-200 text-gray-600 hover:border-[#9333ea]'}`}
            >
              {brand}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Mức giá */}
      <div className="pb-4 border-b border-gray-100">
        <h3 className="text-sm font-medium text-gray-800 mb-3">Khoảng giá</h3>
        <div className="space-y-2">
          {priceRanges.map((range) => (
            <label key={range.value} className="flex items-center cursor-pointer group">
              <input type="radio" name="price" className="hidden" checked={selectedPrice === range.value} onChange={() => setSelectedPrice(range.value)} />
              <span className={`text-sm flex items-center gap-2 transition ${selectedPrice === range.value ? 'text-[#9333ea]' : 'text-gray-600 hover:text-[#9333ea]'}`}>
                <div className={`w-3.5 h-3.5 border rounded-sm flex items-center justify-center ${selectedPrice === range.value ? 'bg-[#9333ea] border-[#9333ea]' : 'border-gray-300 group-hover:border-[#9333ea]'}`}>
                  {selectedPrice === range.value && <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
                </div>
                {range.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      <button onClick={() => { setSelectedSport(null); setSelectedCategory(null); setSelectedBrand(null); setSelectedPrice(null); }} className="w-full py-2 bg-[#9333ea] hover:bg-[#d73211] text-white rounded-sm text-sm uppercase transition shadow-sm font-medium">
        Xóa tất cả
      </button>
    </div>
  );
};

export default Filter;
