import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from './CartContext';
import CartItem from './CartItem';
import CartSummary from './CartSummary';

const steps = ['Giỏ hàng', 'Giao hàng', 'Thanh toán'];

const CartPage = () => {
    const { cartItems } = useCart();
    const totalItems = cartItems.reduce((total, item) => total + Number(item.quantity || 0), 0);

    return (
        <main className="min-h-screen bg-gray-50">
            <div className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
                <section className="mb-8 rounded-3xl bg-white p-6 shadow-sm lg:p-8">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div>
                            <p className="text-xs font-black uppercase tracking-[0.22em] text-purple-600">TechPunk checkout</p>
                            <h1 className="mt-2 text-3xl font-black uppercase italic tracking-tight text-gray-950 lg:text-4xl">
                                Giỏ hàng của bạn
                            </h1>
                            <p className="mt-2 text-sm font-medium text-gray-500">
                                {cartItems.length} dòng sản phẩm, tổng cộng {totalItems} món trong giỏ.
                            </p>
                        </div>

                        <div className="grid min-w-[280px] grid-cols-3 overflow-hidden rounded-2xl border border-gray-200 bg-gray-50">
                            {steps.map((step, index) => (
                                <div key={step} className={`px-4 py-3 text-center text-xs font-black uppercase ${index === 0 ? 'bg-purple-600 text-white' : 'text-gray-500'}`}>
                                    <span className="mr-1">{index + 1}</span>
                                    {step}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {cartItems.length === 0 ? (
                    <section className="rounded-3xl border border-dashed border-gray-300 bg-white px-6 py-20 text-center shadow-sm">
                        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-purple-50 text-purple-600">
                            <svg className="h-10 w-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-black text-gray-950">Giỏ hàng đang trống</h2>
                        <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">Chọn vài món công nghệ trước, sau đó quay lại đây để kiểm tra đơn hàng.</p>
                        <Link to="/" className="mt-7 inline-flex rounded-2xl bg-purple-600 px-8 py-4 text-sm font-black uppercase tracking-widest text-white transition hover:bg-purple-700">
                            Tiếp tục mua sắm
                        </Link>
                    </section>
                ) : (
                    <div className="grid gap-8 lg:grid-cols-[1fr_390px]">
                        <section className="space-y-4">
                            {cartItems.map((item) => (
                                <CartItem key={`${item.id}-${item.size}`} item={item} />
                            ))}
                        </section>

                        <div className="space-y-5">
                            <CartSummary />
                            <div className="rounded-3xl border border-purple-100 bg-purple-50 p-5">
                                <div className="mb-2 flex items-center gap-2 text-purple-700">
                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span className="text-sm font-black uppercase">Gợi ý trước khi thanh toán</span>
                                </div>
                                <p className="text-sm leading-6 text-purple-900/70">
                                    Kiểm tra đúng phiên bản/cấu hình trước khi đặt hàng. Shop sẽ giữ giá và tồn kho sau khi đơn được tạo.
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
};

export default CartPage;
