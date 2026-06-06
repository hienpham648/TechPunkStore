import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import orderApi from '../../api/orderApi';
import authApi from '../../api/authApi';
import { useCart } from '../Cart/CartContext';

const CheckoutPage = () => {
    const { cartItems, clearCart } = useCart();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        fullName: localStorage.getItem('username') || '',
        phone: '',
        address: ''
    });
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        const username = localStorage.getItem('username');
        if (!token) {
            toast.error('Vui lòng đăng nhập để thanh toán!');
            navigate('/login');
            return;
        }

        if (username) {
            const fetchUserInfo = async () => {
                try {
                    const res = await authApi.getUserInfo(username);
                    if (res.data) {
                        setFormData(prev => ({
                            ...prev,
                            phone: res.data.phone || prev.phone,
                            address: res.data.address || prev.address
                        }));
                    }
                } catch (error) {
                    console.error('Lỗi lấy thông tin người dùng:', error);
                }
            };
            fetchUserInfo();
        }
    }, [navigate]);

    const subtotal = cartItems.reduce((acc, item) => acc + Number(item.price || 0) * Number(item.quantity || 0), 0);
    const shipping = subtotal > 500000 ? 0 : 30000;
    const total = subtotal + shipping;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleCheckout = async (e) => {
        e.preventDefault();

        if (cartItems.length === 0) {
            toast.error('Giỏ hàng của bạn đang trống!');
            return;
        }

        try {
            setLoading(true);
            const username = localStorage.getItem('username');

            if (username) {
                try {
                    await authApi.updateUserInfo(username, {
                        address: formData.address,
                        phone: formData.phone
                    });
                } catch (err) {
                    console.error('Không thể lưu địa chỉ:', err);
                }
            }

            const orderPayload = {
                username: formData.fullName,
                phone: formData.phone,
                address: formData.address,
                totalAmount: total,
                items: cartItems.map(item => ({
                    productId: item.id,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    size: item.size,
                    imageUrl: item.imageUrl
                }))
            };

            const orderResponse = await orderApi.createOrder(orderPayload);
            const orderId = orderResponse.data?.id || Math.floor(Math.random() * 10000);

            clearCart();
            toast.success('Đặt hàng thành công!');
            navigate('/payment', {
                state: {
                    orderId,
                    totalAmount: total,
                    items: cartItems
                }
            });
        } catch (error) {
            console.error('Lỗi khi tạo đơn hàng:', error);
            toast.error('Đã xảy ra lỗi khi tạo đơn hàng, vui lòng thử lại!');
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-gray-50">
            <div className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
                <section className="mb-8 rounded-3xl bg-white p-6 shadow-sm lg:p-8">
                    <p className="text-center text-xs font-black uppercase tracking-[0.22em] text-purple-600">Bước 2/3</p>
                    <h1 className="mt-2 text-center text-3xl font-black uppercase italic tracking-tight text-gray-950 lg:text-4xl">
                        Xác nhận giao hàng
                    </h1>
                    <div className="mx-auto mt-6 grid max-w-xl grid-cols-3 overflow-hidden rounded-2xl border border-gray-200 bg-gray-50 text-center text-xs font-black uppercase">
                        <span className="px-3 py-3 text-gray-500">Giỏ hàng</span>
                        <span className="bg-purple-600 px-3 py-3 text-white">Giao hàng</span>
                        <span className="px-3 py-3 text-gray-500">Thanh toán</span>
                    </div>
                </section>

                <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_430px]">
                    <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm lg:p-8">
                        <div className="mb-8 flex items-center justify-between gap-4 border-b border-gray-100 pb-6">
                            <div>
                                <h2 className="text-2xl font-black uppercase text-gray-950">Thông tin nhận hàng</h2>
                                <p className="mt-1 text-sm text-gray-500">Thông tin này sẽ được lưu lại cho lần mua sau.</p>
                            </div>
                            <div className="hidden h-12 w-12 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 sm:flex">
                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                        </div>

                        <form id="checkout-form" onSubmit={handleCheckout} className="grid gap-5">
                            <label className="block">
                                <span className="mb-2 block text-sm font-black text-gray-700">Họ và tên</span>
                                <input
                                    required
                                    type="text"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-5 py-4 font-bold text-gray-950 outline-none transition focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100"
                                    placeholder="Ví dụ: Nguyễn Văn A"
                                />
                            </label>

                            <label className="block">
                                <span className="mb-2 block text-sm font-black text-gray-700">Số điện thoại</span>
                                <input
                                    required
                                    type="text"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-5 py-4 font-bold text-gray-950 outline-none transition focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100"
                                    placeholder="0912345678"
                                />
                            </label>

                            <label className="block">
                                <span className="mb-2 block text-sm font-black text-gray-700">Địa chỉ giao hàng</span>
                                <textarea
                                    required
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    rows="4"
                                    className="w-full resize-none rounded-2xl border border-gray-200 bg-gray-50 px-5 py-4 font-bold text-gray-950 outline-none transition focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100"
                                    placeholder="Số nhà, đường, phường/xã, quận/huyện, thành phố"
                                />
                            </label>
                        </form>
                    </section>

                    <aside className="overflow-hidden rounded-3xl bg-gray-950 text-white shadow-xl lg:sticky lg:top-24 lg:self-start">
                        <div className="border-b border-white/10 px-7 py-7">
                            <p className="text-xs font-black uppercase tracking-[0.22em] text-purple-200">Tóm tắt</p>
                            <h2 className="mt-1 text-2xl font-black uppercase italic">Đơn hàng</h2>
                        </div>

                        <div className="max-h-64 space-y-3 overflow-y-auto px-7 py-6">
                            {cartItems.map(item => (
                                <div key={`${item.id}-${item.size}`} className="flex gap-3 rounded-2xl bg-white/5 p-3">
                                    <img src={item.imageUrl} alt={item.name} className="h-14 w-14 rounded-xl object-cover" />
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-sm font-bold">{item.quantity}x {item.name}</p>
                                        <p className="mt-1 text-[11px] font-bold uppercase text-purple-200">{item.size || 'Standard'}</p>
                                    </div>
                                    <p className="text-sm font-black">{(Number(item.price || 0) * Number(item.quantity || 0)).toLocaleString()}đ</p>
                                </div>
                            ))}
                        </div>

                        <div className="space-y-4 border-t border-white/10 px-7 py-6 text-sm">
                            <div className="flex justify-between text-gray-300">
                                <span>Tạm tính</span>
                                <span className="font-bold text-white">{subtotal.toLocaleString()}đ</span>
                            </div>
                            <div className="flex justify-between text-gray-300">
                                <span>Vận chuyển</span>
                                <span className="font-bold text-white">{shipping === 0 ? 'Miễn phí' : `${shipping.toLocaleString()}đ`}</span>
                            </div>
                            <div className="flex items-end justify-between gap-4 border-t border-white/10 pt-4">
                                <span className="whitespace-nowrap font-black uppercase">Cần thanh toán</span>
                                <span className="text-3xl font-black text-purple-300">{total.toLocaleString()}đ</span>
                            </div>
                        </div>

                        <div className="px-7 pb-7">
                            <button
                                type="submit"
                                form="checkout-form"
                                disabled={loading}
                                className="w-full rounded-2xl bg-purple-600 py-4 text-sm font-black uppercase tracking-widest text-white transition hover:bg-purple-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {loading ? 'Đang xử lý...' : 'Đặt hàng ngay'}
                            </button>
                        </div>
                    </aside>
                </div>
            </div>
        </main>
    );
};

export default CheckoutPage;
