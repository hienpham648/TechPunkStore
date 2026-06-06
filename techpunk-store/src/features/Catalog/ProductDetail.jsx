import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCart } from '../Cart/CartContext';
import productApi from '../../api/productApi';
import toast from 'react-hot-toast';
import reviewApi from '../../api/reviewApi';
import { getProductVariantOptions, getVariantPrice } from '../../utils/productVariants';
import { getProductImageUrl } from '../../utils/productImages';

const ProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    
    const [product, setProduct] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedSize, setSelectedSize] = useState(null);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        window.scrollTo(0, 0);
        fetchProduct();
        fetchReviews();
    }, [id]);

    const fetchProduct = async () => {
        try {
            setLoading(true);
            const res = await productApi.getById(id);
            setProduct(res.data);
        } catch (error) {
            console.error("Lỗi:", error);
            toast.error("Không tìm thấy sản phẩm!");
            navigate('/');
        } finally {
            setLoading(false);
        }
    };

    const fetchReviews = async () => {
        try {
            const response = await reviewApi.getReviewsByProduct(id);
            setReviews(response.data || []);
        } catch (error) {
            console.error("Lỗi khi lấy đánh giá:", error);
        }
    };

    if (loading) {
        return (
            <div className="container mx-auto px-6 py-12 animate-pulse">
                <div className="flex flex-col md:flex-row gap-12">
                    <div className="w-full md:w-1/2 h-96 bg-gray-200 rounded-3xl"></div>
                    <div className="w-full md:w-1/2 space-y-6 pt-6">
                        <div className="h-10 bg-gray-200 rounded-xl w-3/4"></div>
                        <div className="h-8 bg-gray-200 rounded-xl w-1/4"></div>
                        <div className="h-4 bg-gray-200 rounded-xl w-full mt-10"></div>
                        <div className="h-4 bg-gray-200 rounded-xl w-5/6"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (!product) return null;

    const variantOptions = getProductVariantOptions(product);
    const requiresSize = variantOptions.length > 0;
    const activeVariant = selectedSize || variantOptions[0]?.value || null;
    const selectedPrice = getVariantPrice(product, activeVariant);
    const productImageUrl = getProductImageUrl(product);

    const handleAddToCart = () => {
        if (requiresSize && !activeVariant) {
            toast.error("Vui lòng chọn Phiên bản trước khi mua!");
            return;
        }
        addToCart({ ...product, price: selectedPrice }, requiresSize ? activeVariant : "Standard");
        toast.success(`Đã thêm ${product.name} vào giỏ hàng!`);
    };

    const hasReviews = reviews.length > 0;
    const avgRating = hasReviews
        ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
        : '0.0';
    const roundedRating = hasReviews ? Math.round(Number(avgRating)) : 0;

    return (
        <div className="container mx-auto max-w-7xl px-4 lg:px-8 py-7">
            <button onClick={() => navigate(-1)} className="mb-5 flex items-center text-sm font-bold text-gray-500 hover:text-black transition">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                QUAY LẠI
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-[440px_minmax(0,1fr)] gap-8 xl:gap-12 items-start">
                <div className="w-full">
                    <div className="relative group rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
                        <div className="relative flex aspect-[4/5] max-h-[470px] min-h-[360px] items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-gray-50 to-gray-100">
                            <img 
                                src={productImageUrl} 
                                alt={product.name} 
                                className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-105"
                            />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-black/5" />
                        </div>
                        <div className="absolute top-7 left-7 flex flex-col items-start gap-2">
                            {product.sport && (
                                <span className="min-w-24 text-center bg-purple-600/95 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-black uppercase shadow text-white border border-purple-500">
                                    {product.sport}
                                </span>
                            )}
                            <span className="min-w-24 text-center bg-white/95 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-black uppercase shadow text-gray-800 border border-gray-100">
                                {product.category?.name || "Khác"}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex min-h-[470px] flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm lg:p-10">
                    <h1 className="max-w-3xl text-3xl lg:text-4xl font-black text-gray-900 leading-tight mb-5 tracking-tight">
                        {product.name}
                    </h1>
                    
                    <div className="mb-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
                        <div className="flex">
                            {[...Array(5)].map((_, i) => (
                                <svg key={i} className={`w-4 h-4 fill-current ${i < roundedRating ? 'text-yellow-400' : 'text-gray-200'}`} viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                            ))}
                        </div>
                        <span className="text-sm font-bold text-gray-400 border-l pl-4 border-gray-200">{reviews.length} Đánh giá</span>
                        <span className="text-sm font-bold text-gray-400 border-l pl-4 border-gray-200">Đã bán: {product.soldQuantity || 0}</span>
                        <span className="text-sm font-bold text-gray-400 border-l pl-4 border-gray-200">Tồn kho: {product.stock || 0}</span>
                    </div>

                    <p className="text-3xl lg:text-4xl font-black text-purple-600 mb-2 italic">
                        {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(selectedPrice)}
                    </p>

                    <p className="mx-auto max-w-3xl text-gray-500 leading-relaxed mb-7 text-base">
                        {product.description || "Đây là sản phẩm công nghệ cao cấp chính hãng từ TechPunkStore. Thiết kế hiện đại mang đậm chất công nghệ tương lai, mang lại hiệu năng tối đa cho người sử dụng."}
                    </p>

                    {requiresSize && (
                        <div className="mb-7 w-full max-w-3xl">
                            <h3 className="mb-3 flex items-center justify-center text-xs font-black uppercase tracking-widest text-gray-400">
                                Chọn Phiên bản Của Bạn
                            </h3>
                            <div className="flex flex-wrap justify-center gap-3">
                                {variantOptions.map(option => (
                                    <button
                                        key={option.value}
                                        onClick={() => setSelectedSize(option.value)}
                                        className={`min-w-24 px-4 h-11 rounded-xl text-sm font-black transition-all flex items-center justify-center border 
                                        ${activeVariant === option.value 
                                            ? 'bg-purple-600 text-white border-purple-600 shadow-md' 
                                            : 'bg-white text-gray-600 border-gray-200 hover:border-black'}`}
                                    >
                                        <span>{option.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="mt-2 flex w-full justify-center">
                        <button 
                            onClick={handleAddToCart}
                            className="flex w-full max-w-3xl items-center justify-center rounded-xl bg-purple-600 py-4 text-base font-black text-white shadow-lg shadow-purple-200 transition-all duration-300 hover:bg-black hover:shadow-gray-200 active:scale-95"
                        >
                            <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                            THÊM VÀO GIỎ HÀNG
                        </button>
                    </div>

                    {/* Features list */}
                    <div className="mt-9 grid w-full max-w-3xl grid-cols-1 gap-4 border-t border-gray-100 pt-6 sm:grid-cols-2">
                        <div className="flex items-center justify-center text-gray-500 font-medium">
                            <svg className="w-5 h-5 mr-3 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                            Chính hãng 100%
                        </div>
                        <div className="flex items-center justify-center text-gray-500 font-medium">
                            <svg className="w-5 h-5 mr-3 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            Giao hàng siêu tốc 2H
                        </div>
                    </div>
                </div>
            </div>

            {/* Phần Bình luận & Đánh giá */}
            <div className="mt-24 border-t border-gray-100 pt-16">
                <div className="flex justify-between items-end mb-12">
                    <div>
                        <h2 className="text-3xl font-black italic uppercase tracking-tighter text-gray-900">Đánh giá khách hàng</h2>
                        <p className="text-gray-400 font-bold text-xs uppercase tracking-widest mt-1">Từ những người đã trải nghiệm thực tế</p>
                    </div>
                    <div className="flex items-center gap-4 bg-purple-50 px-6 py-3 rounded-2xl">
                        <span className="text-3xl font-black text-purple-600">{hasReviews ? avgRating : '--'}</span>
                        <div className="flex flex-col">
                            <div className="flex">
                                {[...Array(5)].map((_, i) => (
                                    <svg key={i} className={`w-3 h-3 fill-current ${i < roundedRating ? 'text-purple-600' : 'text-purple-200'}`} viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                                ))}
                            </div>
                            <span className="text-[10px] font-black text-purple-400 uppercase tracking-widest">
                                {hasReviews ? `Dựa trên ${reviews.length} đánh giá` : 'Chưa có đánh giá'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {reviews.length > 0 ? reviews.map((review, i) => (
                        <div key={review.id || i} className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center font-black text-white">{review.username?.charAt(0).toUpperCase()}</div>
                                    <div>
                                        <h4 className="font-bold text-gray-800">{review.username}</h4>
                                        <p className="text-[10px] text-gray-400 font-bold uppercase">{new Date(review.createdAt).toLocaleDateString('vi-VN')}</p>
                                    </div>
                                </div>
                                <div className="flex text-yellow-400">
                                    {[...Array(review.rating)].map((_, i) => (
                                        <svg key={i} className="w-3 h-3 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                                    ))}
                                </div>
                            </div>
                            <p className="text-gray-500 mb-4 italic">"{review.content}"</p>
                        </div>
                    )) : (
                        <div className="col-span-2 text-center py-12 bg-gray-50 rounded-3xl">
                            <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">Chưa có đánh giá nào cho sản phẩm này.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ProductDetail;
