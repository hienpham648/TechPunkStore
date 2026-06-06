import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import orderApi from '../../api/orderApi';

const formatCurrency = (value = 0) => (
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value || 0)
);

const statusLabels = {
    PENDING: 'Chờ thanh toán',
    PREPARING: 'Chuẩn bị hàng',
    SHIPPING: 'Đang giao',
    DELIVERED: 'Hoàn thành',
    CANCELLED: 'Đã hủy',
};

const statusColors = {
    PENDING: 'bg-yellow-50 text-yellow-700',
    PREPARING: 'bg-purple-50 text-purple-700',
    SHIPPING: 'bg-blue-50 text-blue-700',
    DELIVERED: 'bg-green-50 text-green-700',
    CANCELLED: 'bg-red-50 text-red-600',
};

const StatCard = ({ title, value, note, accent = 'purple', children }) => {
    const accentMap = {
        purple: 'from-purple-600 to-fuchsia-600 shadow-purple-100',
        green: 'from-emerald-500 to-teal-500 shadow-emerald-100',
        blue: 'from-blue-500 to-cyan-500 shadow-blue-100',
        amber: 'from-amber-500 to-orange-500 shadow-amber-100',
    };

    return (
        <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-xs font-black uppercase tracking-widest text-gray-400">{title}</p>
                    <h3 className="mt-3 text-3xl font-black text-gray-950">{value}</h3>
                    {note && <p className="mt-2 text-sm font-bold text-gray-400">{note}</p>}
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${accentMap[accent]} text-white shadow-lg`}>
                    {children}
                </div>
            </div>
        </div>
    );
};

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true);
                const response = await orderApi.getAdminStats();
                setStats(response.data);
            } catch (error) {
                console.error('Không thể tải thống kê admin:', error);
                toast.error('Không thể tải dashboard admin!');
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const maxDailyRevenue = useMemo(() => {
        const values = stats?.dailyRevenue?.map(item => item.revenue || 0) || [];
        return Math.max(...values, 1);
    }, [stats]);

    const maxStatusCount = useMemo(() => {
        const values = stats?.statusSummary?.map(item => item.count || 0) || [];
        return Math.max(...values, 1);
    }, [stats]);

    if (loading) {
        return <div className="py-24 text-center text-2xl font-black italic text-purple-600 animate-pulse">ĐANG TẢI DASHBOARD...</div>;
    }

    if (!stats) {
        return (
            <div className="container mx-auto px-6 py-16 text-center">
                <p className="font-bold text-gray-500">Chưa có dữ liệu thống kê.</p>
            </div>
        );
    }

    return (
        <div className="container mx-auto px-6 py-10">
            <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                    <p className="text-sm font-black uppercase tracking-[0.25em] text-purple-600">Admin analytics</p>
                    <h2 className="mt-2 text-4xl font-black uppercase tracking-tight text-gray-950">
                        Tổng quan <span className="text-purple-600">TechPunk</span>
                    </h2>
                    <p className="mt-2 font-medium text-gray-500">Theo dõi doanh thu, đơn hàng và sản phẩm bán chạy từ dữ liệu thật.</p>
                </div>

                <div className="flex flex-wrap gap-3">
                    <Link to="/admin/products" className="rounded-2xl border border-gray-200 bg-white px-5 py-3 text-sm font-black text-gray-700 shadow-sm transition hover:border-purple-300 hover:text-purple-600">
                        Quản lý sản phẩm
                    </Link>
                    <Link to="/admin/orders" className="rounded-2xl bg-purple-600 px-5 py-3 text-sm font-black text-white shadow-lg shadow-purple-100 transition hover:bg-gray-950">
                        Quản lý đơn hàng
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
                <StatCard title="Doanh thu hoàn thành" value={formatCurrency(stats.revenue)} note={`${stats.deliveredOrders} đơn hoàn thành`} accent="purple">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8c-2.21 0-4 .895-4 2s1.79 2 4 2 4 .895 4 2-1.79 2-4 2m0-8V6m0 12v-2" /></svg>
                </StatCard>
                <StatCard title="Tổng đơn hàng" value={stats.totalOrders} note={`${stats.pendingOrders} đơn chờ thanh toán`} accent="blue">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5h6m-8 4h10m-10 4h10m-7 4h4M5 3h14v18H5z" /></svg>
                </StatCard>
                <StatCard title="Sản phẩm đã bán" value={stats.totalSoldItems} note="Không tính đơn đã hủy" accent="green">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20 7 12 3 4 7m16 0-8 4m8-4v10l-8 4M4 7l8 4m-8-4v10l8 4m0-10v10" /></svg>
                </StatCard>
                <StatCard title="Giá trị TB/đơn" value={formatCurrency(stats.averageOrderValue)} note={`Tổng giá trị: ${formatCurrency(stats.totalOrderValue)}`} accent="amber">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 19V5m0 14h16M8 16V9m4 7V7m4 9v-5" /></svg>
                </StatCard>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[1.35fr_0.9fr]">
                <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h3 className="text-xl font-black text-gray-950">Doanh thu 7 ngày</h3>
                            <p className="text-sm font-bold text-gray-400">Chỉ tính đơn đã hoàn thành</p>
                        </div>
                        <span className="rounded-full bg-purple-50 px-4 py-2 text-xs font-black uppercase text-purple-600">7 ngày gần nhất</span>
                    </div>

                    <div className="flex h-64 items-end gap-3 rounded-3xl bg-gray-50 p-5">
                        {(stats.dailyRevenue || []).map((day) => {
                            const height = Math.max(8, Math.round(((day.revenue || 0) / maxDailyRevenue) * 100));
                            return (
                                <div key={day.date} className="flex flex-1 flex-col items-center gap-3">
                                    <div className="flex h-44 w-full items-end">
                                        <div
                                            className="w-full rounded-t-2xl bg-gradient-to-t from-purple-600 to-fuchsia-400 shadow-lg shadow-purple-100 transition hover:from-gray-950 hover:to-purple-700"
                                            style={{ height: `${height}%` }}
                                            title={formatCurrency(day.revenue)}
                                        />
                                    </div>
                                    <div className="text-center">
                                        <p className="text-[11px] font-black text-gray-500">{new Date(day.date).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })}</p>
                                        <p className="mt-1 text-[10px] font-bold text-gray-400">{day.orderCount} đơn</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                    <h3 className="text-xl font-black text-gray-950">Trạng thái đơn</h3>
                    <p className="mb-6 text-sm font-bold text-gray-400">Phân bổ theo toàn bộ đơn hàng</p>

                    <div className="space-y-4">
                        {(stats.statusSummary || []).map((item) => {
                            const width = Math.max(4, Math.round(((item.count || 0) / maxStatusCount) * 100));
                            return (
                                <div key={item.status}>
                                    <div className="mb-2 flex items-center justify-between gap-3">
                                        <span className={`rounded-full px-3 py-1 text-xs font-black ${statusColors[item.status] || 'bg-gray-100 text-gray-600'}`}>
                                            {statusLabels[item.status] || item.status}
                                        </span>
                                        <span className="text-sm font-black text-gray-700">{item.count} đơn</span>
                                    </div>
                                    <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                                        <div className="h-full rounded-full bg-purple-600" style={{ width: `${width}%` }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
                <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                    <h3 className="text-xl font-black text-gray-950">Top sản phẩm bán chạy</h3>
                    <p className="mb-5 text-sm font-bold text-gray-400">Xếp theo số lượng đã bán</p>

                    <div className="space-y-4">
                        {(stats.topProducts || []).map((product, index) => (
                            <div key={`${product.productId}-${index}`} className="flex items-center gap-4 rounded-2xl bg-gray-50 p-3">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-600 text-sm font-black text-white">#{index + 1}</div>
                                <img src={product.imageUrl || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=200'} alt={product.name} className="h-14 w-14 rounded-xl object-cover" />
                                <div className="min-w-0 flex-1">
                                    <p className="truncate font-black text-gray-900">{product.name}</p>
                                    <p className="text-xs font-bold text-gray-400">{product.quantitySold} sản phẩm • {formatCurrency(product.revenue)}</p>
                                </div>
                            </div>
                        ))}
                        {(stats.topProducts || []).length === 0 && (
                            <p className="rounded-2xl bg-gray-50 p-8 text-center text-sm font-bold text-gray-400">Chưa có dữ liệu sản phẩm bán chạy.</p>
                        )}
                    </div>
                </section>

                <section className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
                    <h3 className="text-xl font-black text-gray-950">Đơn hàng mới nhất</h3>
                    <p className="mb-5 text-sm font-bold text-gray-400">Theo thời gian tạo đơn</p>

                    <div className="space-y-3">
                        {(stats.latestOrders || []).map((order) => (
                            <div key={order.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 p-4">
                                <div>
                                    <p className="font-black text-gray-950">Đơn #{order.id}</p>
                                    <p className="text-xs font-bold text-gray-400">{order.username || 'Khách hàng'} • {order.itemCount} sản phẩm</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-black text-purple-600">{formatCurrency(order.totalAmount)}</p>
                                    <span className={`mt-1 inline-flex rounded-full px-3 py-1 text-[10px] font-black ${statusColors[order.status] || 'bg-gray-100 text-gray-600'}`}>
                                        {statusLabels[order.status] || order.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </div>
        </div>
    );
};

export default AdminDashboard;
