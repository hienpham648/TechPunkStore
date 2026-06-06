import React, { useEffect, useState } from 'react';
import orderApi from '../../api/orderApi';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import reviewApi from '../../api/reviewApi';

const sortOrdersNewestFirst = (list = []) => {
    return [...list].sort((a, b) => {
        const dateA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;

        if (dateB !== dateA) return dateB - dateA;
        return Number(b?.id || 0) - Number(a?.id || 0);
    });
};

const syncOrderStatusSnapshot = (list = []) => {
    const username = localStorage.getItem('username');
    if (!username) return;

    const snapshot = list.reduce((acc, order) => {
        if (order?.id) acc[order.id] = order.status;
        return acc;
    }, {});

    localStorage.setItem(`techpunk:order-statuses:${username}`, JSON.stringify(snapshot));
    localStorage.setItem(`techpunk:order-unread:${username}`, '0');
    window.dispatchEvent(new CustomEvent('order-notifications-cleared'));
};

const OrderHistory = () => {
    const [orders, setOrders] = useState([]);
    const [filteredOrders, setFilteredOrders] = useState([]);
    const [activeTab, setActiveTab] = useState('ALL');
    const [loading, setLoading] = useState(true);
    const [expandedOrderIds, setExpandedOrderIds] = useState([]);
    const navigate = useNavigate();

    // Review Modal States
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [selectedItemForReview, setSelectedItemForReview] = useState(null);
    const [reviewQueue, setReviewQueue] = useState([]);
    const [reviewIndex, setReviewIndex] = useState(0);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewContent, setReviewContent] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);

    const tabs = [
        { id: 'ALL', label: 'Tất cả' },
        { id: 'PENDING', label: 'Chờ thanh toán' },
        { id: 'PREPARING', label: 'Vận chuyển' },
        { id: 'SHIPPING', label: 'Đang giao' },
        { id: 'DELIVERED', label: 'Hoàn thành' },
        { id: 'CANCELLED', label: 'Đã hủy' },
    ];

    const getTabCount = (tabId) => {
        if (tabId === 'ALL') {
            return orders.length;
        }

        return orders.filter(order => order.status === tabId).length;
    };

    const toggleOrderExpanded = (orderId) => {
        setExpandedOrderIds(prev => (
            prev.includes(orderId)
                ? prev.filter(id => id !== orderId)
                : [...prev, orderId]
        ));
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'PENDING':
                return { text: 'Chờ thanh toán', className: 'bg-yellow-50 text-yellow-700 border-yellow-100' };
            case 'PREPARING':
                return { text: 'Đang chuẩn bị hàng', className: 'bg-purple-50 text-purple-700 border-purple-100' };
            case 'SHIPPING':
                return { text: 'Đang giao hàng', className: 'bg-blue-50 text-blue-700 border-blue-100' };
            case 'DELIVERED':
                return { text: 'Giao hàng thành công', className: 'bg-green-50 text-green-700 border-green-100' };
            case 'CANCELLED':
                return { text: 'Đã hủy', className: 'bg-red-50 text-red-600 border-red-100' };
            default:
                return { text: status, className: 'bg-gray-50 text-gray-600 border-gray-100' };
        }
    };

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await orderApi.getMyOrders();
                const data = sortOrdersNewestFirst(response.data || []);
                setOrders(data);
                setFilteredOrders(data);
                syncOrderStatusSnapshot(data);
            } catch (error) {
                console.error("Lỗi khi lấy lịch sử đơn hàng:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    useEffect(() => {
        if (activeTab === 'ALL') {
            setFilteredOrders(orders);
        } else {
            setFilteredOrders(sortOrdersNewestFirst(orders.filter(order => order.status === activeTab)));
        }
    }, [activeTab, orders]);

    const handlePayNow = (order) => {
        navigate('/payment', { 
            state: { 
                orderId: order.id, 
                totalAmount: order.totalAmount,
                items: order.items 
            } 
        });
    };

    const handleCancelOrder = async (orderId) => {
        if (window.confirm("Bạn có chắc chắn muốn hủy đơn hàng này không?")) {
            try {
                await orderApi.updateOrderStatus(orderId, 'CANCELLED');
                toast.success("Đã hủy đơn hàng thành công!");
                setOrders(sortOrdersNewestFirst(orders.map(o => o.id === orderId ? { ...o, status: 'CANCELLED' } : o)));
            } catch (error) {
                console.error("Lỗi khi hủy đơn hàng:", error);
                toast.error("Không thể hủy đơn hàng lúc này!");
            }
        }
    };

    const resetReviewForm = () => {
        setReviewRating(5);
        setReviewContent("");
    };

    const handleOpenReview = (items = []) => {
        const reviewableItems = items.filter(item => item?.productId);

        if (reviewableItems.length === 0) {
            toast.error("Đơn hàng này không có sản phẩm hợp lệ để đánh giá!");
            return;
        }

        setReviewQueue(reviewableItems);
        setReviewIndex(0);
        setSelectedItemForReview(reviewableItems[0]);
        setReviewRating(5);
        setReviewContent("");
        setShowReviewModal(true);
    };

    const handleSubmitReview = async () => {
        if (!reviewContent.trim()) {
            toast.error("Vui lòng nhập nội dung đánh giá!");
            return;
        }

        try {
            setSubmittingReview(true);
            const username = localStorage.getItem('username') || "Ẩn danh";
            await reviewApi.addReview(selectedItemForReview.productId, {
                username,
                content: reviewContent,
                rating: reviewRating
            });

            const nextIndex = reviewIndex + 1;
            if (nextIndex < reviewQueue.length) {
                toast.success("Đã lưu đánh giá. Chuyển sang sản phẩm tiếp theo!");
                setReviewIndex(nextIndex);
                setSelectedItemForReview(reviewQueue[nextIndex]);
                resetReviewForm();
            } else {
                toast.success("Cảm ơn bạn đã đánh giá tất cả sản phẩm trong đơn hàng!");
                setShowReviewModal(false);
                setSelectedItemForReview(null);
                setReviewQueue([]);
                setReviewIndex(0);
                resetReviewForm();
            }
        } catch (error) {
            console.error("Lỗi khi gửi đánh giá:", error);
            toast.error("Không thể gửi đánh giá lúc này!");
        } finally {
            setSubmittingReview(false);
        }
    };

    if (loading) {
        return <div className="text-center py-20 font-bold text-gray-400">Đang tải lịch sử đơn hàng...</div>;
    }

    return (
        <div className="bg-gray-50 min-h-screen pb-20">
            {/* Review Modal */}
            {showReviewModal && selectedItemForReview && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                        <div className="bg-purple-600 px-8 py-6 text-white flex justify-between items-center">
                            <div>
                                <h3 className="text-xl font-black italic tracking-tighter uppercase">Đánh giá sản phẩm</h3>
                                {reviewQueue.length > 1 && (
                                    <p className="mt-1 text-xs font-bold text-white/75">
                                        Sản phẩm {reviewIndex + 1}/{reviewQueue.length}
                                    </p>
                                )}
                            </div>
                            <button
                                onClick={() => {
                                    setShowReviewModal(false);
                                    setSelectedItemForReview(null);
                                    setReviewQueue([]);
                                    setReviewIndex(0);
                                    resetReviewForm();
                                }}
                                className="hover:rotate-90 transition duration-300"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                        
                        <div className="p-8">
                            <div className="flex gap-4 items-center mb-8 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                                <img src={selectedItemForReview.imageUrl} alt="" className="w-16 h-16 object-cover rounded-xl border border-white shadow-sm" />
                                <div>
                                    <h4 className="font-black text-gray-800 line-clamp-1">{selectedItemForReview.name}</h4>
                                    <p className="text-xs text-gray-400 font-bold uppercase tracking-widest">Phân loại: {selectedItemForReview.size}</p>
                                </div>
                            </div>

                            <div className="text-center mb-8">
                                <p className="text-sm font-black text-gray-400 uppercase tracking-widest mb-4">Bạn thấy sản phẩm thế nào?</p>
                                <div className="flex justify-center gap-2">
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button 
                                            key={star}
                                            onClick={() => setReviewRating(star)}
                                            className={`w-12 h-12 flex items-center justify-center rounded-xl transition-all duration-300 ${reviewRating >= star ? 'text-yellow-400 bg-yellow-50 scale-110' : 'text-gray-200'}`}
                                        >
                                            <svg className="w-8 h-8 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                                        </button>
                                    ))}
                                </div>
                                <p className="mt-2 text-xs font-black text-purple-600 uppercase">
                                    {reviewRating === 5 ? "Tuyệt vời" : reviewRating === 4 ? "Hài lòng" : reviewRating === 3 ? "Bình thường" : reviewRating === 2 ? "Không tốt" : "Tệ"}
                                </p>
                            </div>

                            <div className="mb-8">
                                <textarea 
                                    value={reviewContent}
                                    onChange={(e) => setReviewContent(e.target.value)}
                                    placeholder="Hãy chia sẻ cảm nhận của bạn về sản phẩm này nhé..."
                                    className="w-full h-32 bg-gray-50 border-transparent focus:bg-white focus:border-purple-600 focus:ring-4 focus:ring-purple-100 rounded-[2rem] p-6 text-sm font-medium transition-all outline-none resize-none"
                                />
                            </div>

                            <button 
                                onClick={handleSubmitReview}
                                disabled={submittingReview}
                                className="w-full bg-black text-white py-5 rounded-[2rem] font-black uppercase tracking-widest hover:bg-purple-600 transition shadow-xl active:scale-95 disabled:opacity-50"
                            >
                                {submittingReview
                                    ? "ĐANG GỬI..."
                                    : reviewIndex + 1 < reviewQueue.length
                                        ? "GỬI & ĐÁNH GIÁ SẢN PHẨM TIẾP"
                                        : "GỬI ĐÁNH GIÁ"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Tab Navigation */}
            <div className="bg-white sticky top-0 z-10 shadow-sm">
                <div className="container mx-auto max-w-5xl">
                    <div className="flex overflow-x-auto scrollbar-hide">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex-1 min-w-[120px] py-3 text-sm font-bold transition-all border-b-2 ${
                                    activeTab === tab.id 
                                    ? 'text-purple-600 border-purple-600' 
                                    : 'text-gray-500 border-transparent hover:text-purple-500'
                                }`}
                            >
                                <span className="flex min-h-[46px] flex-col items-center justify-center gap-1">
                                    <span className="flex h-5 items-center justify-center">
                                        {getTabCount(tab.id) > 0 && (
                                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[11px] font-black text-white shadow-sm shadow-red-200">
                                                {getTabCount(tab.id)}
                                            </span>
                                        )}
                                    </span>
                                    <span>{tab.label}</span>
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 max-w-5xl mt-8">
                {filteredOrders.length === 0 ? (
                    <div className="bg-white rounded-3xl p-20 text-center shadow-sm flex flex-col items-center">
                        <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                            <svg className="w-12 h-12 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                            </svg>
                        </div>
                        <p className="text-gray-400 text-lg font-medium">Chưa có đơn hàng nào trong mục này.</p>
                        <Link to="/" className="mt-6 text-purple-600 font-bold hover:underline">Tiếp tục mua sắm ngay</Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {filteredOrders.map(order => {
                            const isExpanded = expandedOrderIds.includes(order.id);
                            const items = order.items || [];
                            const itemCount = items.reduce((total, item) => total + Number(item.quantity || 0), 0);
                            const statusBadge = getStatusBadge(order.status);
                            const firstItem = items[0];

                            return (
                                <div key={order.id} className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:border-purple-100 hover:shadow-md">
                                    <button
                                        type="button"
                                        onClick={() => toggleOrderExpanded(order.id)}
                                        className="w-full px-6 py-5 text-left"
                                    >
                                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
                                            <div className="flex min-w-0 items-center gap-4">
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-purple-600 text-[10px] font-black text-white">
                                                    TP
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="mb-1 flex flex-wrap items-center gap-2">
                                                        <h3 className="font-black text-gray-900">Đơn hàng #{order.id}</h3>
                                                        <span className={`rounded-full border px-3 py-1 text-[11px] font-black uppercase ${statusBadge.className}`}>
                                                            {statusBadge.text}
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold text-gray-400">
                                                        <span>{itemCount || items.length} sản phẩm</span>
                                                        {firstItem && <span className="line-clamp-1">Món đầu: {firstItem.name}</span>}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between gap-5 lg:justify-end">
                                                <div className="hidden -space-x-3 sm:flex">
                                                    {items.slice(0, 4).map((item, idx) => (
                                                        <img
                                                            key={`${item.productId || item.id}-${idx}`}
                                                            src={item.imageUrl || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=200"}
                                                            alt={item.name}
                                                            className="h-11 w-11 rounded-xl border-2 border-white object-cover shadow-sm"
                                                        />
                                                    ))}
                                                    {items.length > 4 && (
                                                        <span className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-white bg-gray-100 text-xs font-black text-gray-500">
                                                            +{items.length - 4}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[11px] font-black uppercase tracking-widest text-gray-400">Tổng tiền</p>
                                                    <p className="text-xl font-black text-purple-600">{Number(order.totalAmount).toLocaleString()}đ</p>
                                                </div>
                                                <span className={`flex h-10 w-10 items-center justify-center rounded-2xl bg-gray-50 text-gray-500 transition ${isExpanded ? 'rotate-180' : ''}`}>
                                                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" />
                                                    </svg>
                                                </span>
                                            </div>
                                        </div>
                                    </button>

                                    {isExpanded && (
                                        <div className="border-t border-gray-100 px-6 py-6">
                                            <div className="space-y-4">
                                                {items.map((item, idx) => (
                                                    <div key={idx} className="flex gap-4 rounded-2xl bg-gray-50 p-4">
                                                        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-white">
                                                            <img
                                                                src={item.imageUrl || "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=200"}
                                                                alt={item.name}
                                                                className="h-full w-full object-cover"
                                                            />
                                                        </div>
                                                        <div className="min-w-0 flex-1">
                                                            <h4 className="line-clamp-1 font-black text-gray-900">{item.name}</h4>
                                                            <p className="mt-1 text-xs font-bold text-gray-400">Phân loại hàng: {item.size || 'Standard'}</p>
                                                            <p className="mt-1 text-sm font-black text-gray-700">x{item.quantity}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="font-black text-purple-600">{Number(item.price || 0).toLocaleString()}đ</p>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="mt-6 flex flex-col gap-4 border-t border-gray-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                                                <div className="flex items-center gap-2">
                                                    <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                                                        <path d="M12 22C6.477 22 2 17.523 2 12S6.477 2 12 2s10 4.477 10 10-4.477 10-10 10zm-1-11v6h2v-6h-2zm0-4v2h2V7h-2z"/>
                                                    </svg>
                                                    <span className="text-sm font-bold text-gray-500">Thành tiền:</span>
                                                    <span className="text-2xl font-black text-purple-600">{Number(order.totalAmount).toLocaleString()}đ</span>
                                                </div>

                                                <div className="flex flex-wrap gap-3 sm:justify-end">
                                                    {order.status === 'PENDING' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleCancelOrder(order.id)}
                                                                className="rounded-xl border border-gray-200 px-6 py-2.5 font-bold text-gray-600 transition hover:bg-gray-50">
                                                                Hủy đơn hàng
                                                            </button>
                                                            <button
                                                                onClick={() => handlePayNow(order)}
                                                                className="rounded-xl bg-purple-600 px-6 py-2.5 font-bold text-white shadow-md transition hover:bg-purple-700">
                                                                Thanh toán
                                                            </button>
                                                        </>
                                                    )}
                                                    {order.status === 'DELIVERED' && (
                                                        <>
                                                            <button
                                                                onClick={() => handleOpenReview(order.items)}
                                                                className="flex items-center gap-2 rounded-xl bg-yellow-500 px-6 py-2.5 font-black text-white shadow-lg shadow-yellow-100 transition hover:bg-black">
                                                                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                                                                Đánh giá ngay
                                                            </button>
                                                            <button className="rounded-xl bg-purple-600 px-6 py-2.5 font-bold text-white transition hover:bg-purple-700">
                                                                Mua lại
                                                            </button>
                                                        </>
                                                    )}
                                                    <button
                                                        onClick={() => {
                                                            window.dispatchEvent(new CustomEvent('open-seller-chat', { detail: { orderId: order.id } }));
                                                        }}
                                                        className="rounded-xl border border-gray-200 px-6 py-2.5 font-bold text-gray-600 transition hover:bg-gray-50"
                                                    >
                                                        Liên hệ người bán
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OrderHistory;
