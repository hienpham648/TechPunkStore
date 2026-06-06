import React from 'react';
import { useCart } from '../Cart/CartContext';

const CartItem = ({ item }) => {
    const { removeFromCart } = useCart();
    const lineTotal = Number(item.price || 0) * Number(item.quantity || 0);

    return (
        <div className="group grid grid-cols-[88px_1fr_auto] items-center gap-5 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-purple-200 hover:shadow-lg sm:grid-cols-[112px_1fr_auto] sm:p-5">
            <div className="h-[88px] w-[88px] overflow-hidden rounded-xl bg-gray-100 sm:h-28 sm:w-28">
                <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
            </div>

            <div className="min-w-0">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-purple-50 px-2.5 py-1 text-[11px] font-black uppercase tracking-wide text-purple-600">
                        {item.size || 'Standard'}
                    </span>
                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-bold text-gray-500">
                        x{item.quantity}
                    </span>
                </div>
                <h3 className="line-clamp-2 text-base font-black text-gray-950 sm:text-lg">{item.name}</h3>
                <div className="mt-3 flex flex-wrap items-end gap-x-5 gap-y-1">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Đơn giá</p>
                        <p className="font-black text-purple-600">{Number(item.price || 0).toLocaleString()}đ</p>
                    </div>
                    <div className="hidden h-8 w-px bg-gray-200 sm:block" />
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">Thành tiền</p>
                        <p className="font-black text-gray-900">{lineTotal.toLocaleString()}đ</p>
                    </div>
                </div>
            </div>

            <button
                onClick={() => removeFromCart(item.id, item.size)}
                className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-500 transition hover:bg-red-500 hover:text-white"
                aria-label={`Xóa ${item.name}`}
                title="Xóa khỏi giỏ"
            >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
            </button>
        </div>
    );
};

export default CartItem;
