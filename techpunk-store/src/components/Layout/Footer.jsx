import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-[#1c1c1c] text-gray-300 pt-12 pb-8 border-t-4 border-[#9333ea]">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-10 text-sm">
          
          {/* Cột 1: Chăm sóc khách hàng */}
          <div>
            <h4 className="font-bold text-white uppercase mb-4 text-xs">Chăm sóc khách hàng</h4>
            <ul className="space-y-2 text-[13px] text-gray-400">
              <li><Link to="#" className="hover:text-[#9333ea] transition">Trung tâm trợ giúp</Link></li>
              <li><Link to="#" className="hover:text-[#9333ea] transition">TechPunk Blog</Link></li>
              <li><Link to="#" className="hover:text-[#9333ea] transition">Hướng dẫn mua hàng</Link></li>
              <li><Link to="#" className="hover:text-[#9333ea] transition">Thanh toán</Link></li>
              <li><Link to="#" className="hover:text-[#9333ea] transition">TechPunk Coins</Link></li>
              <li><Link to="#" className="hover:text-[#9333ea] transition">Vận chuyển</Link></li>
              <li><Link to="#" className="hover:text-[#9333ea] transition">Trả hàng & Hoàn tiền</Link></li>
              <li><Link to="#" className="hover:text-[#9333ea] transition">Chăm sóc khách hàng</Link></li>
              <li><Link to="#" className="hover:text-[#9333ea] transition">Chính sách bảo hành</Link></li>
            </ul>
          </div>

          {/* Cột 2: Về TechPunk */}
          <div>
            <h4 className="font-bold text-white uppercase mb-4 text-xs">Về TechPunk</h4>
            <ul className="space-y-2 text-[13px] text-gray-400">
              <li><Link to="#" className="hover:text-[#9333ea] transition">Giới thiệu về TechPunk</Link></li>
              <li><Link to="#" className="hover:text-[#9333ea] transition">Chính sách bảo mật</Link></li>
              <li><Link to="#" className="hover:text-[#9333ea] transition">Chính hãng</Link></li>
              <li><Link to="#" className="hover:text-[#9333ea] transition">Flash Deals</Link></li>
              <li><Link to="#" className="hover:text-[#9333ea] transition">Liên hệ truyền thông</Link></li>
            </ul>
          </div>

          {/* Cột 3: Thanh toán & Vận chuyển */}
          <div>
            <h4 className="font-bold text-white uppercase mb-4 text-xs">Thanh toán</h4>
            <div className="flex flex-wrap gap-2 mb-6">
              <div className="bg-white p-1 rounded-sm shadow-sm flex items-center justify-center w-[50px] h-[30px]">
                <img src="https://placehold.co/50x30/1434CB/ffffff?text=Visa" alt="Visa" className="max-w-full max-h-full" />
              </div>
              <div className="bg-white p-1 rounded-sm shadow-sm flex items-center justify-center w-[50px] h-[30px]">
                <img src="https://placehold.co/50x30/FF5F00/ffffff?text=Mastercard" alt="Mastercard" className="max-w-full max-h-full" />
              </div>
              <div className="bg-white p-1 rounded-sm shadow-sm flex items-center justify-center w-[50px] h-[30px]">
                <img src="https://placehold.co/50x30/004B87/ffffff?text=JCB" alt="JCB" className="max-w-full max-h-full" />
              </div>
              <div className="bg-white p-1 rounded-sm shadow-sm flex items-center justify-center w-[50px] h-[30px]">
                <img src="https://placehold.co/50x30/002663/ffffff?text=Amex" alt="Amex" className="max-w-full max-h-full" />
              </div>
            </div>
            
            <h4 className="font-bold text-white uppercase mb-4 text-xs">Đơn vị vận chuyển</h4>
            <div className="flex flex-wrap gap-2">
              <div className="bg-white p-1 rounded-sm shadow-sm flex items-center justify-center w-[50px] h-[30px]">
                <img src="https://placehold.co/50x30?text=SPX" alt="SPX" className="max-w-full max-h-full" />
              </div>
              <div className="bg-white p-1 rounded-sm shadow-sm flex items-center justify-center w-[50px] h-[30px]">
                <img src="https://placehold.co/50x30?text=GHTK" alt="GHTK" className="max-w-full max-h-full" />
              </div>
              <div className="bg-white p-1 rounded-sm shadow-sm flex items-center justify-center w-[50px] h-[30px]">
                <img src="https://placehold.co/50x30?text=GHN" alt="GHN" className="max-w-full max-h-full" />
              </div>
            </div>
          </div>

          {/* Cột 4: Theo dõi chúng tôi */}
          <div>
            <h4 className="font-bold text-white uppercase mb-4 text-xs">Theo dõi chúng tôi trên</h4>
            <ul className="space-y-2 text-[13px] text-gray-400">
              <li>
                <a href="#" className="hover:text-[#9333ea] transition flex items-center gap-2">
                  <img src="https://placehold.co/16x16/1877F2/ffffff?text=f" alt="Facebook" className="w-4 h-4 rounded-full" /> Facebook
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[#9333ea] transition flex items-center gap-2">
                  <img src="https://placehold.co/16x16/E1306C/ffffff?text=Ig" alt="Instagram" className="w-4 h-4 rounded-full" /> Instagram
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-[#9333ea] transition flex items-center gap-2">
                  <img src="https://placehold.co/16x16/0077B5/ffffff?text=in" alt="LinkedIn" className="w-4 h-4 rounded-sm" /> LinkedIn
                </a>
              </li>
            </ul>
          </div>

          {/* Cột 5: Tải ứng dụng */}
          <div>
            <h4 className="font-bold text-white uppercase mb-4 text-xs">Tải ứng dụng TechPunk</h4>
            <div className="flex gap-2">
              <div className="w-[80px] h-[80px] bg-white p-1 rounded-sm shadow-sm flex items-center justify-center">
                <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://techpunk.vn" alt="QR Code" className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col gap-2 justify-between">
                <div className="bg-black border border-gray-600 p-1 rounded-sm h-[36px] w-[90px] flex justify-center items-center gap-1 cursor-pointer hover:bg-gray-800 transition">
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 384 512"><path d="M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z"/></svg>
                  <div className="flex flex-col items-start justify-center">
                    <span className="text-[6px] text-gray-300 leading-none mb-[2px]">Download on the</span>
                    <span className="text-[10px] font-bold text-white leading-none">App Store</span>
                  </div>
                </div>
                <div className="bg-black border border-gray-600 p-1 rounded-sm h-[36px] w-[90px] flex justify-center items-center gap-1 cursor-pointer hover:bg-gray-800 transition">
                  <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 512 512"><path d="M325.3 234.3L104.6 13l280.8 161.2-60.1 60.1zM47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.5 21.7 35.3l256.6-256L47 0zm425.2 225.6l-58.9-34.1-65.7 64.5 65.7 64.5 60.1-34.1c18-14.3 18-46.5-1.2-60.8zM104.6 499l280.8-161.2-60.1-60.1L104.6 499z"/></svg>
                  <div className="flex flex-col items-start justify-center">
                    <span className="text-[6px] text-gray-300 leading-none mb-[2px]">GET IT ON</span>
                    <span className="text-[10px] font-bold text-white leading-none">Google Play</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Region & Map */}
        <div className="border-t border-[#2e2e2e] pt-8 mb-8 pb-4">
          <div className="flex flex-col md:flex-row justify-center items-start md:items-center text-[13px] text-gray-400 gap-4 mb-8">
            <div>
              <span>© 2026 TechPunk. Tất cả các quyền được bảo lưu.</span>
            </div>
          </div>

          {/* Vị trí trên bản đồ */}
          <div className="mb-8 overflow-hidden rounded-3xl border border-[#2e2e2e] bg-[#111] shadow-2xl">
            <div className="relative h-[300px] w-full bg-[#151515]">
              <iframe
                src="https://maps.google.com/maps?q=107%2F6%2F26A%20duong%20so%2038%2C%20Phuong%20Hiep%20Binh%2C%20Thanh%20pho%20Ho%20Chi%20Minh%2C%20Viet%20Nam&t=m&z=16&ie=UTF8&iwloc=&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0, display: 'block' }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Vị trí TechPunkStore"
              />
            </div>
          </div>

          <div className="text-center text-xs text-gray-400 space-y-4">
            <div className="flex justify-center space-x-6 uppercase font-medium mb-8 text-[12px]">
              <span className="hover:text-[#9333ea] cursor-pointer">Chính sách bảo mật</span>
              <span className="hover:text-[#9333ea] cursor-pointer">Quy chế hoạt động</span>
              <span className="hover:text-[#9333ea] cursor-pointer">Chính sách vận chuyển</span>
              <span className="hover:text-[#9333ea] cursor-pointer">Chính sách trả hàng và hoàn tiền</span>
            </div>
            
            <div className="flex justify-center items-center space-x-4 mb-4">
              {/* BCT images removed as requested */}
            </div>

            <p className="mb-1">Công ty TNHH TechPunkStore</p>
            <p className="mb-1">Địa chỉ: Phòng 5, Tòa nhà SPunk, số 107/6/26A đường số 38, Phường Hiệp Bình, Thành phố Hồ Chí Minh, Việt Nam. Tổng đài hỗ trợ: 19001221 - Email: cskh@techpunk.vn</p>
            <p className="mb-1">Chịu Trách Nhiệm Quản Lý Nội Dung: Phạm Quang Hiền- Điện thoại liên hệ: 0342827606 (ext 4678)</p>
            <p className="mb-1">Mã số doanh nghiệp: 0106773789 do Sở Kế hoạch & Đầu tư TP Hà Nội cấp lần đầu ngày 10/02/2026</p>
            <p>© 2015 - Bản quyền thuộc về Công ty TNHH TechPunkStore</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
