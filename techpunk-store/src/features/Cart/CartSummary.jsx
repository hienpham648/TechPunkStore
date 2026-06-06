import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../Cart/CartContext';

const CartSummary = () => {
    const { cartItems } = useCart();
    const navigate = useNavigate();

    const subtotal = cartItems.reduce((acc, item) => acc + Number(item.price || 0) * Number(item.quantity || 0), 0);
    const shipping = subtotal > 500000 ? 0 : 30000;
    const total = subtotal + shipping;

    return (
        <aside className="sticky top-24 overflow-hidden rounded-3xl border border-purple-100 bg-white shadow-xl">
            <div className="bg-gradient-to-br from-gray-950 via-gray-900 to-purple-950 px-7 py-7 text-white">
                <div className="mb-6 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-black uppercase tracking-[0.22em] text-purple-200">Tổng kết</p>
                        <h3 className="mt-1 text-2xl font-black uppercase italic">Đơn hàng</h3>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10">
                        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 14l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 5.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.031 9-11.622 0-.34-.014-.675-.382-1.016z" />
                        </svg>
                    </div>
                </div>

                <div className="space-y-4 text-sm">
                    <div className="flex justify-between text-gray-300">
                        <span>Tạm tính</span>
                        <span className="font-bold text-white">{subtotal.toLocaleString()}đ</span>
                    </div>
                    <div className="flex justify-between text-gray-300">
                        <span>Vận chuyển</span>
                        <span className="font-bold text-white">{shipping === 0 ? 'Miễn phí' : `${shipping.toLocaleString()}đ`}</span>
                    </div>
                    <div className="border-t border-white/10 pt-4">
                        <div className="flex items-end justify-between">
                            <span className="font-black uppercase">Cần trả</span>
                            <span className="text-3xl font-black text-purple-300">{total.toLocaleString()}đ</span>
                        </div>
                    </div>
                </div>

                <button
                    onClick={() => navigate('/checkout')}
                    className="mt-7 w-full rounded-2xl bg-purple-600 py-4 text-sm font-black uppercase tracking-widest text-white shadow-lg shadow-purple-950/30 transition hover:bg-purple-500 active:scale-[0.98]"
                >
                    Thanh toán ngay
                </button>
            </div>

            <div className="grid grid-cols-2 gap-3 p-5 text-xs font-bold text-gray-600">
                <div className="rounded-2xl bg-purple-50 p-4">
                    <p className="mb-1 text-purple-600">Miễn phí ship</p>
                    <p className="font-medium text-gray-500">Cho đơn từ 500.000đ</p>
                </div>
                <div className="rounded-2xl bg-gray-50 p-4">
                    <p className="mb-1 text-gray-900">Đổi trả 30 ngày</p>
                    <p className="font-medium text-gray-500">Hỗ trợ nhanh</p>
                </div>
            </div>
        </aside>
    );
};

export default CartSummary;
