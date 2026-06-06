import React, { useEffect, useState, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useCart } from '../../features/Cart/CartContext'; // 1. Import hook useCart
import productApi from '../../api/productApi';
import orderApi from '../../api/orderApi';
import { removeDiacritics } from '../../utils/stringHelper';
import toast from 'react-hot-toast';

const orderStatusLabels = {
    PENDING: 'Chờ thanh toán',
    PREPARING: 'Đang chuẩn bị hàng',
    SHIPPING: 'Đang giao hàng',
    DELIVERED: 'Giao hàng thành công',
    CANCELLED: 'Đã hủy',
};

const getOrderStatusKey = (user) => `techpunk:order-statuses:${user}`;
const getOrderUnreadKey = (user) => `techpunk:order-unread:${user}`;

const Header = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    
    // Lazily initialize states from LocalStorage to avoid set-state-in-effect errors on mount
    const [username, setUsername] = useState(() => {
        const token = localStorage.getItem('accessToken');
        return token ? localStorage.getItem('username') : null;
    });
    const [email, setEmail] = useState(() => {
        const token = localStorage.getItem('accessToken');
        if (!token) return null;
        const storedUser = localStorage.getItem('username');
        return localStorage.getItem('email') || (storedUser ? `${storedUser.toLowerCase()}@example.com` : null);
    });
    const [role, setRole] = useState(() => {
        const token = localStorage.getItem('accessToken');
        return token ? localStorage.getItem('role') : null;
    });
    
    const [showUserMenu, setShowUserMenu] = useState(false);
    const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || "");
    const [products, setProducts] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [orderNotificationCount, setOrderNotificationCount] = useState(0);

    // Load products on focus for search autocomplete suggestions
    const handleFocus = async () => {
        setShowSuggestions(true);
        if (products.length === 0) {
            try {
                const res = await productApi.getAll();
                setProducts(res.data || []);
            } catch (err) {
                console.error("Lỗi khi tải sản phẩm gợi ý:", err);
            }
        }
    };

    const handleBlur = () => {
        setTimeout(() => {
            setShowSuggestions(false);
        }, 250);
    };

    // Filter suggestions by accent-insensitive search query using derived state (useMemo)
    const suggestions = useMemo(() => {
        if (!searchTerm.trim()) return [];

        const normalizedQuery = removeDiacritics(searchTerm);
        return products
            .filter(p => removeDiacritics(p.name).includes(normalizedQuery))
            .slice(0, 6);
    }, [searchTerm, products]);
    
    const { cartItems } = useCart();
    const totalQuantity = cartItems.reduce((total, item) => total + item.quantity, 0);

    const checkAuth = () => {
        const token = localStorage.getItem('accessToken');
        const storedUser = localStorage.getItem('username');
        const storedEmail = localStorage.getItem('email') || (storedUser ? `${storedUser.toLowerCase()}@example.com` : null);
        const storedRole = localStorage.getItem('role');
        
        if (token && storedUser) {
            setUsername(storedUser);
            setEmail(storedEmail);
            setRole(storedRole);
        } else {
            setUsername(null);
            setEmail(null);
            setRole(null);
        }
    };

    const clearOrderNotifications = () => {
        if (!username) return;
        localStorage.setItem(getOrderUnreadKey(username), '0');
        setOrderNotificationCount(0);
    };

    useEffect(() => {
        window.addEventListener('storage', checkAuth);
        return () => window.removeEventListener('storage', checkAuth);
    }, []);

    useEffect(() => {
        const handleCleared = () => setOrderNotificationCount(0);
        window.addEventListener('order-notifications-cleared', handleCleared);
        return () => window.removeEventListener('order-notifications-cleared', handleCleared);
    }, []);

    useEffect(() => {
        if (!username || role === 'ROLE_ADMIN') {
            setOrderNotificationCount(0);
            return undefined;
        }

        const unreadKey = getOrderUnreadKey(username);
        const statusKey = getOrderStatusKey(username);
        setOrderNotificationCount(Number(localStorage.getItem(unreadKey) || 0));

        let isMounted = true;

        const checkOrderChanges = async () => {
            try {
                const response = await orderApi.getMyOrders();
                const orders = response.data || [];
                const nextSnapshot = orders.reduce((acc, order) => {
                    if (order?.id) acc[order.id] = order.status;
                    return acc;
                }, {});

                const previousSnapshot = JSON.parse(localStorage.getItem(statusKey) || '{}');
                const hasPreviousSnapshot = Object.keys(previousSnapshot).length > 0;

                if (hasPreviousSnapshot) {
                    const changedOrders = orders.filter(order => (
                        order?.id &&
                        previousSnapshot[order.id] &&
                        previousSnapshot[order.id] !== order.status
                    ));

                    if (changedOrders.length > 0) {
                        const nextUnread = Number(localStorage.getItem(unreadKey) || 0) + changedOrders.length;
                        localStorage.setItem(unreadKey, String(nextUnread));
                        if (isMounted) {
                            setOrderNotificationCount(nextUnread);
                            const latestOrder = changedOrders[0];
                            toast.success(`Đơn hàng #${latestOrder.id} đã chuyển sang ${orderStatusLabels[latestOrder.status] || latestOrder.status}`);
                        }
                    }
                }

                localStorage.setItem(statusKey, JSON.stringify(nextSnapshot));
            } catch (error) {
                console.error("Lỗi khi kiểm tra thông báo đơn hàng:", error);
            }
        };

        checkOrderChanges();
        const intervalId = window.setInterval(checkOrderChanges, 10000);

        return () => {
            isMounted = false;
            window.clearInterval(intervalId);
        };
    }, [username, role]);

    useEffect(() => {
        const query = searchParams.get('search') || "";
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setSearchTerm(query);
    }, [searchParams]);

    const handleLogout = () => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('username');
        localStorage.removeItem('role');
        setOrderNotificationCount(0);
        window.dispatchEvent(new Event("storage"));
        setShowUserMenu(false);
        navigate('/login');
    };

    const handleSearch = (e) => {
        e.preventDefault();
        setShowSuggestions(false);
        if (searchTerm.trim()) {
            navigate(`/?search=${encodeURIComponent(searchTerm.trim())}`);
        } else {
            navigate('/');
        }
    };

    return (
        <header className="bg-gradient-to-b from-[#7e22ce] to-[#9333ea] sticky top-0 z-50 transition-all duration-300 shadow-md">
            <div className="container mx-auto px-4 lg:px-8">
                <div className="flex h-20 items-center justify-between gap-8">
                    
                    {/* Logo */}
                    <Link to="/" className="flex-shrink-0 group">
                        <div className="text-3xl font-black italic tracking-tighter flex items-center">
                            <span className="text-white group-hover:scale-110 transition duration-300">TECH</span>
                            <span className="text-white ml-1">PUNK</span>
                        </div>
                    </Link>

                    {/* Search Bar - Center */}
                    <div className="hidden lg:flex flex-grow max-w-2xl">
                        <form onSubmit={handleSearch} className="relative w-full group">
                            <input 
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onFocus={handleFocus}
                                onBlur={handleBlur}
                                placeholder="Tìm kiếm MacBook, iPhone, bàn phím cơ..."
                                className="w-full bg-white text-gray-800 border-none focus:outline-none focus:ring-2 focus:ring-white rounded-sm py-2.5 px-4 pr-16 text-sm font-medium transition-all duration-300 shadow-sm"
                                autoComplete="off"
                            />
                            <button type="submit" className="absolute right-1 top-1/2 -translate-y-1/2 bg-[#7e22ce] hover:bg-[#6b21a8] text-white text-sm px-5 py-1.5 rounded-sm transition flex items-center justify-center">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </button>

                            {/* Autocomplete Search Suggestions Dropdown */}
                            {showSuggestions && suggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-1 bg-white shadow-xl border border-gray-100 overflow-hidden z-50 rounded-sm">
                                    <div className="py-1 max-h-[360px] overflow-y-auto">
                                        {suggestions.map((product) => (
                                            <div
                                                key={product.id}
                                                onClick={() => {
                                                    setShowSuggestions(false);
                                                    navigate(`/product/${product.id}`);
                                                }}
                                                className="flex items-center px-4 py-2 hover:bg-gray-100 cursor-pointer transition duration-200 group"
                                            >
                                                <div className="flex-grow min-w-0">
                                                    <p className="text-sm text-gray-800 truncate">
                                                        {product.name}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </form>
                    </div>

                    {/* Right Section: Navigation & Profile */}
                    <div className="flex items-center gap-2 lg:gap-6">
                        
                        {/* Nav Links */}
                        <nav className="hidden xl:flex items-center gap-6 mr-4 border-r border-white/30 pr-6 text-white">
                            {username && (
                                <Link to="/orders" onClick={clearOrderNotifications} className="text-sm font-medium hover:text-white/80 transition relative">
                                    Đơn hàng
                                    {orderNotificationCount > 0 && (
                                        <span className="absolute -top-3 -right-4 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-black text-white ring-2 ring-white">
                                            {orderNotificationCount > 9 ? '9+' : orderNotificationCount}
                                        </span>
                                    )}
                                </Link>
                            )}
                        </nav>

                        {/* Cart */}
                        <Link to="/cart" className="relative p-2 hover:bg-white/10 rounded-full transition group">
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                            {totalQuantity > 0 && (
                                <span className="absolute -top-1 -right-1 bg-white text-[#9333ea] text-[10px] font-bold rounded-full h-5 min-w-5 px-1.5 flex items-center justify-center border border-[#9333ea]">
                                    {totalQuantity}
                                </span>
                            )}
                        </Link>

                        {/* User Menu */}
                        <div className="relative ml-2">
                            {username ? (
                                <>
                                    <button 
                                        onClick={() => setShowUserMenu(!showUserMenu)}
                                        className="flex items-center gap-2 p-1 hover:bg-white/10 rounded-full transition duration-300 text-white"
                                    >
                                        <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white font-bold text-sm">
                                            {username.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="hidden md:block min-w-0 text-left">
                                            <p className="max-w-24 truncate text-sm font-semibold leading-none">{username}</p>
                                        </div>
                                    </button>

                                    {showUserMenu && (
                                        <div className="absolute top-full right-0 mt-3 w-64 overflow-hidden rounded-md border border-purple-200 bg-purple-100 py-2 text-left shadow-xl z-50">
                                            <Link to="/profile" onClick={() => setShowUserMenu(false)} className="block whitespace-nowrap px-5 py-3 text-sm font-medium text-gray-800 transition hover:bg-white/80 hover:text-[#9333ea]">
                                                Tài khoản của tôi
                                            </Link>
                                            <Link to="/orders" onClick={() => { clearOrderNotifications(); setShowUserMenu(false); }} className="flex items-center justify-between whitespace-nowrap px-5 py-3 text-sm font-medium text-gray-800 transition hover:bg-white/80 hover:text-[#9333ea]">
                                                <span>Đơn mua</span>
                                                {orderNotificationCount > 0 && (
                                                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1.5 text-[10px] font-black text-white">
                                                        {orderNotificationCount > 9 ? '9+' : orderNotificationCount}
                                                    </span>
                                                )}
                                            </Link>
                                            {role === 'ROLE_ADMIN' && (
                                                <>
                                                    <Link to="/admin/dashboard" onClick={() => setShowUserMenu(false)} className="block whitespace-nowrap px-5 py-3 text-sm font-medium text-gray-800 transition hover:bg-white/80 hover:text-[#9333ea]">
                                                        Thống Kê Doanh Thu
                                                    </Link>
                                                    <Link to="/admin/products" onClick={() => setShowUserMenu(false)} className="block whitespace-nowrap px-5 py-3 text-sm font-medium text-gray-800 transition hover:bg-white/80 hover:text-[#9333ea]">
                                                        Quản lý sản phẩm
                                                    </Link>
                                                    <Link to="/admin/orders" onClick={() => setShowUserMenu(false)} className="block whitespace-nowrap px-5 py-3 text-sm font-medium text-gray-800 transition hover:bg-white/80 hover:text-[#9333ea]">
                                                        Quản lý đơn hàng
                                                    </Link>
                                                </>
                                            )}
                                            <button 
                                                onClick={handleLogout}
                                                className="w-full whitespace-nowrap px-5 py-3 text-left text-sm font-medium text-gray-800 transition hover:bg-white/80 hover:text-[#9333ea]"
                                            >
                                                Đăng xuất
                                            </button>
                                        </div>
                                    )}
                                </>
                            ) : (
                                <Link to="/login" className="text-white hover:text-white/80 font-medium px-2 py-1 text-sm transition">
                                    Đăng nhập
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};

export default Header;
