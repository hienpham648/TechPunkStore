import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import paymentApi from '../../api/paymentApi';
import { useCart } from '../Cart/CartContext';

const banks = [
    { code: 'VCB', name: 'Vietcombank', account: '1028 888 888', color: 'bg-emerald-600' },
    { code: 'TCB', name: 'Techcombank', account: '1903 666 999', color: 'bg-red-600' },
    { code: 'MB', name: 'MB Bank', account: '8888 2026', color: 'bg-blue-700' },
    { code: 'ACB', name: 'ACB', account: '6868 9999', color: 'bg-sky-600' },
    { code: 'VPB', name: 'VPBank', account: '2026 2911', color: 'bg-green-600' },
    { code: 'TPB', name: 'TPBank', account: '0342 827 609', color: 'bg-purple-600' }
];

const methods = [
    {
        id: 'MOMO',
        title: 'MoMo QR',
        subtitle: 'Quét mã bằng ví MoMo',
        selected: 'border-pink-500 bg-pink-50',
        accent: 'text-pink-700'
    },
    {
        id: 'BANK_TRANSFER',
        title: 'Internet Banking',
        subtitle: 'Chọn ngân hàng và chuyển khoản demo',
        selected: 'border-purple-500 bg-purple-50',
        accent: 'text-purple-700'
    },
    {
        id: 'CASH_ON_DELIVERY',
        title: 'Thanh toán khi nhận hàng',
        subtitle: 'Trả tiền mặt sau khi kiểm tra hàng',
        selected: 'border-gray-900 bg-gray-50',
        accent: 'text-gray-900'
    }
];

const Payment = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { clearCart } = useCart();

    const [loading, setLoading] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('CASH_ON_DELIVERY');
    const [selectedBankCode, setSelectedBankCode] = useState(banks[0].code);
    const [showMomoQR, setShowMomoQR] = useState(false);
    const [paymentSuccess, setPaymentSuccess] = useState(false);

    const orderState = location.state || {};
    const { orderId, totalAmount, items = [] } = orderState;
    const selectedBank = banks.find(bank => bank.code === selectedBankCode) || banks[0];

    useEffect(() => {
        let timer;
        if (showMomoQR) {
            timer = setTimeout(() => {
                handleFinishPayment();
            }, 10000);
        }
        return () => clearTimeout(timer);
    }, [showMomoQR]);

    if (!orderId) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 px-4 text-center">
                <div className="rounded-3xl bg-white p-10 shadow-xl">
                    <h2 className="text-2xl font-black text-gray-950">Không tìm thấy thông tin đơn hàng</h2>
                    <button onClick={() => navigate('/cart')} className="mt-6 rounded-2xl bg-purple-600 px-6 py-3 font-black text-white">
                        Quay lại giỏ hàng
                    </button>
                </div>
            </div>
        );
    }

    const handlePaymentSubmit = () => {
        if (paymentMethod === 'MOMO') {
            setShowMomoQR(true);
            return;
        }

        handleFinishPayment();
    };

    const handleFinishPayment = async () => {
        try {
            if (paymentMethod === 'MOMO') {
                setPaymentSuccess(true);
                await new Promise(resolve => setTimeout(resolve, 1500));
            } else {
                setLoading(true);
            }

            const username = localStorage.getItem('username') || 'Khách vãng lai';

            await paymentApi.pay({
                orderId,
                amount: totalAmount,
                method: paymentMethod,
                username,
                bankCode: paymentMethod === 'BANK_TRANSFER' ? selectedBank.code : null,
                bankName: paymentMethod === 'BANK_TRANSFER' ? selectedBank.name : null
            });

            if (paymentMethod === 'CASH_ON_DELIVERY') {
                toast.success('Đã ghi nhận đơn hàng COD. Vui lòng chuẩn bị tiền khi nhận hàng!');
            } else if (paymentMethod === 'BANK_TRANSFER') {
                toast.success(`Đã ghi nhận thanh toán qua ${selectedBank.name}. Shop đang chuẩn bị hàng cho bạn.`);
            } else {
                toast.success('Thanh toán thành công! Shop đang chuẩn bị hàng cho bạn.');
            }
            clearCart();
            navigate('/orders');
        } catch (error) {
            console.error('Lỗi khi thanh toán:', error);
            toast.error('Đã có lỗi xảy ra trong quá trình xử lý thanh toán!');
        } finally {
            setLoading(false);
            setShowMomoQR(false);
        }
    };

    const qrData = `TECHPUNK BANK TRANSFER\nORDER:${orderId}\nBANK:${selectedBank.name}\nACCOUNT:${selectedBank.account}\nAMOUNT:${Number(totalAmount).toLocaleString()} VND`;

    return (
        <main className="relative min-h-screen bg-gray-50">
            {showMomoQR && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
                    <div className="relative w-full max-w-md overflow-hidden rounded-3xl bg-white p-8 text-center shadow-2xl">
                        <div className="absolute left-0 right-0 top-0 h-2 bg-pink-600" />
                        {!paymentSuccess ? (
                            <>
                                <h2 className="mt-2 text-3xl font-black italic text-pink-700">MoMo QR</h2>
                                <p className="mt-2 text-sm text-gray-500">Quét mã để thanh toán đơn #{orderId}</p>
                                <div className="mx-auto my-7 w-fit rounded-3xl border-4 border-pink-600 bg-white p-4 shadow-xl">
                                    <img
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(`THÔNG TIN THANH TOÁN:\n- Mã đơn hàng: #${orderId}\n- Số tiền cần trả: ${Number(totalAmount).toLocaleString()} VNĐ`)}`}
                                        alt="Order QR Code"
                                        className="h-52 w-52 object-contain"
                                    />
                                </div>
                                <div className="rounded-2xl bg-pink-50 p-4">
                                    <p className="text-xs font-black uppercase tracking-widest text-pink-500">Số tiền</p>
                                    <p className="text-2xl font-black text-pink-700">{Number(totalAmount).toLocaleString()}đ</p>
                                </div>
                                <button onClick={() => setShowMomoQR(false)} className="mt-6 text-sm font-black text-gray-400 hover:text-gray-900">
                                    Hủy giao dịch
                                </button>
                            </>
                        ) : (
                            <div className="py-10">
                                <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-100 text-green-500">
                                    <svg className="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                                    </svg>
                                </div>
                                <h3 className="text-2xl font-black text-green-600">Thanh toán thành công</h3>
                                <p className="mt-2 text-sm text-gray-500">Đang chuyển về đơn hàng...</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            <div className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
                <section className="mb-8 rounded-3xl bg-white p-6 text-center shadow-sm lg:p-8">
                    <p className="text-xs font-black uppercase tracking-[0.22em] text-purple-600">Bước 3/3</p>
                    <h1 className="mt-2 text-3xl font-black uppercase italic tracking-tight text-gray-950 lg:text-4xl">
                        Thanh toán đơn hàng
                    </h1>
                    <p className="mt-2 text-sm font-medium text-gray-500">Mã đơn hàng #{orderId}</p>
                </section>

                <div className="grid gap-8 lg:grid-cols-[390px_1fr]">
                    <aside className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm lg:sticky lg:top-24 lg:self-start">
                        <div className="bg-gray-950 px-7 py-7 text-white">
                            <p className="text-xs font-black uppercase tracking-[0.22em] text-purple-200">Tổng thanh toán</p>
                            <p className="mt-2 text-4xl font-black text-purple-300">{Number(totalAmount).toLocaleString()}đ</p>
                        </div>
                        <div className="max-h-[360px] space-y-3 overflow-y-auto p-5">
                            {items.map((item, idx) => (
                                <div key={`${item.id}-${item.size}-${idx}`} className="flex gap-3 rounded-2xl bg-gray-50 p-3">
                                    <img src={item.imageUrl} alt={item.name} className="h-16 w-16 rounded-xl object-cover" />
                                    <div className="min-w-0 flex-1">
                                        <p className="line-clamp-1 text-sm font-black text-gray-950">{item.name}</p>
                                        <p className="mt-1 text-[11px] font-bold uppercase text-purple-600">{item.quantity}x • {item.size || 'Standard'}</p>
                                    </div>
                                    <p className="text-sm font-black text-gray-900">{(Number(item.price || 0) * Number(item.quantity || 0)).toLocaleString()}đ</p>
                                </div>
                            ))}
                        </div>
                    </aside>

                    <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm lg:p-8">
                        <div className="mb-7">
                            <h2 className="text-2xl font-black uppercase text-gray-950">Chọn phương thức</h2>
                            <p className="mt-1 text-sm text-gray-500">Bạn có thể mô phỏng chuyển khoản ngân hàng, MoMo hoặc COD.</p>
                        </div>

                        <div className="grid gap-4">
                            {methods.map(method => {
                                const active = paymentMethod === method.id;
                                return (
                                    <button
                                        key={method.id}
                                        type="button"
                                        onClick={() => setPaymentMethod(method.id)}
                                        className={`flex items-center gap-4 rounded-2xl border p-5 text-left transition hover:border-purple-300 ${active ? method.selected : 'border-gray-200 bg-white'}`}
                                    >
                                        <span className={`flex h-11 w-11 items-center justify-center rounded-2xl ${active ? 'bg-white shadow-sm' : 'bg-gray-50'}`}>
                                            <span className={`h-3 w-3 rounded-full ${active ? 'bg-purple-600' : 'bg-gray-300'}`} />
                                        </span>
                                        <span className="flex-1">
                                            <span className={`block font-black ${active ? method.accent : 'text-gray-900'}`}>{method.title}</span>
                                            <span className="mt-1 block text-sm text-gray-500">{method.subtitle}</span>
                                        </span>
                                        {active && (
                                            <span className="rounded-full bg-purple-600 px-3 py-1 text-[11px] font-black uppercase text-white">
                                                Đang chọn
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>

                        {paymentMethod === 'BANK_TRANSFER' && (
                            <div className="mt-6 rounded-3xl border border-purple-100 bg-purple-50/60 p-5">
                                <div className="mb-4 flex items-center justify-between gap-4">
                                    <div>
                                        <h3 className="font-black uppercase text-gray-950">Chọn ngân hàng</h3>
                                        <p className="mt-1 text-sm text-gray-500">Demo chuyển khoản theo mã đơn hàng.</p>
                                    </div>
                                    <span className="rounded-full bg-white px-3 py-1 text-xs font-black text-purple-600">#{orderId}</span>
                                </div>

                                <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
                                    {banks.map(bank => (
                                        <button
                                            key={bank.code}
                                            type="button"
                                            onClick={() => setSelectedBankCode(bank.code)}
                                            className={`rounded-2xl border p-4 text-left transition ${selectedBankCode === bank.code ? 'border-purple-600 bg-white shadow-sm' : 'border-transparent bg-white/60 hover:bg-white'}`}
                                        >
                                            <span className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl text-xs font-black text-white ${bank.color}`}>
                                                {bank.code}
                                            </span>
                                            <span className="block font-black text-gray-950">{bank.name}</span>
                                            <span className="mt-1 block text-xs font-bold text-gray-400">{bank.account}</span>
                                        </button>
                                    ))}
                                </div>

                                <div className="mt-5 grid gap-5 rounded-2xl bg-white p-5 md:grid-cols-[150px_1fr]">
                                    <img
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(qrData)}`}
                                        alt="Bank transfer QR"
                                        className="h-[150px] w-[150px] rounded-2xl border border-gray-100 bg-white p-2"
                                    />
                                    <div className="space-y-3 text-sm">
                                        <div className="flex justify-between gap-4">
                                            <span className="font-bold text-gray-500">Ngân hàng</span>
                                            <span className="font-black text-gray-950">{selectedBank.name}</span>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <span className="font-bold text-gray-500">Số tài khoản</span>
                                            <span className="font-black text-gray-950">{selectedBank.account}</span>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <span className="font-bold text-gray-500">Nội dung</span>
                                            <span className="font-black text-purple-600">TECHPUNK {orderId}</span>
                                        </div>
                                        <div className="flex justify-between gap-4 border-t pt-3">
                                            <span className="font-bold text-gray-500">Số tiền</span>
                                            <span className="font-black text-purple-600">{Number(totalAmount).toLocaleString()}đ</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="mt-8 rounded-2xl bg-gray-50 p-5">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-black uppercase text-gray-500">Cần thanh toán</span>
                                <span className="text-3xl font-black text-purple-600">{Number(totalAmount).toLocaleString()}đ</span>
                            </div>
                        </div>

                        <button
                            onClick={handlePaymentSubmit}
                            disabled={loading}
                            className={`mt-6 w-full rounded-2xl py-4 text-sm font-black uppercase tracking-widest text-white shadow-lg transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 ${paymentMethod === 'MOMO' ? 'bg-pink-700 hover:bg-pink-800' : 'bg-purple-600 hover:bg-purple-700'}`}
                        >
                            {loading ? 'Đang tiến hành...' : paymentMethod === 'MOMO' ? 'Quét mã MoMo' : paymentMethod === 'BANK_TRANSFER' ? `Xác nhận ${selectedBank.name}` : 'Xác nhận thanh toán'}
                        </button>

                        <p className="mt-4 flex items-center justify-center gap-1 text-xs font-medium text-gray-400">
                            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                            </svg>
                            Giao dịch được xử lý an toàn trong môi trường demo.
                        </p>
                    </section>
                </div>
            </div>
        </main>
    );
};

export default Payment;
