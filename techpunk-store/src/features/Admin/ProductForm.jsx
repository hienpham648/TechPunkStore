import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import productApi from '../../api/productApi';

const emptyVariant = (sortOrder = 1) => ({
    name: '',
    value: '',
    priceDelta: 0,
    stock: 0,
    sortOrder
});

const ProductForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEditMode = !!id;

    const [loading, setLoading] = useState(isEditMode);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        price: '',
        imageUrl: '',
        sport: 'Apple',
        category: { id: 1, name: 'Laptop' },
        stock: 0,
        description: '',
        variants: []
    });

    const sports = ['Apple', 'Samsung', 'Sony', 'ASUS', 'Razer', 'Logitech', 'Dell', 'HP', 'Lenovo', 'MSI', 'Microsoft', 'Nintendo', 'HyperX', 'JBL', 'Xiaomi', 'OPPO', 'Vivo', 'Google'];
    const categories = [
        { id: 1, name: 'Laptop' },
        { id: 2, name: 'Điện thoại' },
        { id: 3, name: 'Bàn phím' },
        { id: 4, name: 'Chuột' },
        { id: 5, name: 'Tai nghe' },
        { id: 6, name: 'Khác' }
    ];

    const basePrice = Number(formData.price || 0);
    const totalVariantStock = useMemo(() => {
        return (formData.variants || []).reduce((total, variant) => total + Number(variant.stock || 0), 0);
    }, [formData.variants]);

    useEffect(() => {
        if (isEditMode) {
            fetchProduct(id);
        }
    }, [id, isEditMode]);

    const fetchProduct = async (productId) => {
        try {
            const res = await productApi.getById(productId);
            const data = res.data;

            if (data) {
                setFormData({
                    name: data.name || '',
                    price: data.price || '',
                    imageUrl: data.imageUrl || '',
                    sport: data.sport || 'Apple',
                    category: data.category || { id: 1, name: 'Laptop' },
                    stock: data.stock !== undefined && data.stock !== null ? data.stock : 0,
                    description: data.description || '',
                    variants: (data.variants || []).map((variant, index) => ({
                        id: variant.id,
                        name: variant.name || '',
                        value: variant.value || '',
                        priceDelta: variant.priceDelta || 0,
                        stock: variant.stock || 0,
                        sortOrder: variant.sortOrder || index + 1
                    }))
                });
            }
        } catch (error) {
            console.error('Lỗi tải thông tin sản phẩm:', error);
            toast.error('Không thể tải dữ liệu sản phẩm!');
            navigate('/admin/products');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === 'categoryId') {
            const selectedCat = categories.find(c => c.id === parseInt(value));
            setFormData({ ...formData, category: selectedCat });
            return;
        }

        setFormData({ ...formData, [name]: value });
    };

    const addVariant = () => {
        setFormData(prev => ({
            ...prev,
            variants: [...prev.variants, emptyVariant(prev.variants.length + 1)]
        }));
    };

    const removeVariant = (index) => {
        setFormData(prev => ({
            ...prev,
            variants: prev.variants
                .filter((_, variantIndex) => variantIndex !== index)
                .map((variant, variantIndex) => ({ ...variant, sortOrder: variantIndex + 1 }))
        }));
    };

    const updateVariant = (index, field, value) => {
        setFormData(prev => ({
            ...prev,
            variants: prev.variants.map((variant, variantIndex) => {
                if (variantIndex !== index) return variant;
                return {
                    ...variant,
                    [field]: ['priceDelta', 'stock', 'sortOrder'].includes(field) ? Number(value || 0) : value
                };
            })
        }));
    };

    const normalizeVariants = () => {
        return (formData.variants || [])
            .map((variant, index) => ({
                id: variant.id,
                name: variant.name.trim(),
                value: (variant.value || variant.name).trim(),
                priceDelta: Number(variant.priceDelta || 0),
                stock: Number(variant.stock || 0),
                sortOrder: index + 1
            }))
            .filter(variant => variant.name && variant.value);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        const variants = normalizeVariants();
        if ((formData.variants || []).length > 0 && variants.length !== formData.variants.length) {
            toast.error('Vui lòng nhập đầy đủ tên và giá trị cho từng cấu hình!');
            setSubmitting(false);
            return;
        }

        try {
            const payload = {
                ...formData,
                price: Number(formData.price || 0),
                stock: Number(formData.stock || 0),
                variants
            };

            if (isEditMode) {
                await productApi.update(id, payload);
                toast.success('Cập nhật thành công!');
            } else {
                await productApi.create(payload);
                toast.success('Thêm mới thành công!');
            }
            navigate('/admin/products');
        } catch (error) {
            console.error('Lỗi khi lưu sản phẩm:', error);
            toast.error('Có lỗi xảy ra, vui lòng thử lại!');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return <div className="py-20 text-center text-2xl font-black italic text-purple-600 animate-pulse">ĐANG TẢI...</div>;
    }

    return (
        <main className="min-h-screen bg-gray-50">
            <div className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
                <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div className="flex items-center gap-4">
                        <Link to="/admin/products" className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-gray-600 shadow-sm transition hover:bg-gray-950 hover:text-white">
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                            </svg>
                        </Link>
                        <div>
                            <p className="text-xs font-black uppercase tracking-[0.22em] text-purple-600">Admin catalog</p>
                            <h1 className="mt-1 text-3xl font-black uppercase italic tracking-tight text-gray-950">
                                {isEditMode ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}
                            </h1>
                        </div>
                    </div>

                    <div className="rounded-2xl bg-white px-5 py-3 text-sm font-bold text-gray-500 shadow-sm">
                        {formData.variants.length > 0 ? `${formData.variants.length} cấu hình • ${totalVariantStock} tồn kho cấu hình` : 'Sản phẩm giá cố định'}
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1fr_360px]">
                    <section className="space-y-6">
                        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm lg:p-8">
                            <div className="mb-6 border-b border-gray-100 pb-5">
                                <h2 className="text-xl font-black uppercase text-gray-950">Thông tin chính</h2>
                                <p className="mt-1 text-sm text-gray-500">Tên, giá gốc, ảnh và mô tả sản phẩm.</p>
                            </div>

                            <div className="grid gap-5">
                                <label className="block">
                                    <span className="mb-2 block text-xs font-black uppercase tracking-widest text-gray-400">Tên sản phẩm</span>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-5 py-4 font-bold text-gray-950 outline-none transition focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100"
                                        placeholder="Ví dụ: MacBook Pro 14 M3 Max"
                                    />
                                </label>

                                <div className="grid gap-5 md:grid-cols-2">
                                    <label className="block">
                                        <span className="mb-2 block text-xs font-black uppercase tracking-widest text-gray-400">Giá gốc</span>
                                        <input
                                            type="number"
                                            name="price"
                                            value={formData.price}
                                            onChange={handleChange}
                                            required
                                            min="0"
                                            className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-5 py-4 font-bold text-gray-950 outline-none transition focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100"
                                            placeholder="15000000"
                                        />
                                    </label>
                                    <label className="block">
                                        <span className="mb-2 block text-xs font-black uppercase tracking-widest text-gray-400">Tồn kho tổng</span>
                                        <input
                                            type="number"
                                            name="stock"
                                            value={formData.stock}
                                            onChange={handleChange}
                                            required
                                            min="0"
                                            className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-5 py-4 font-bold text-gray-950 outline-none transition focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100"
                                            placeholder="10"
                                        />
                                    </label>
                                </div>

                                <label className="block">
                                    <span className="mb-2 block text-xs font-black uppercase tracking-widest text-gray-400">Link ảnh</span>
                                    <input
                                        type="url"
                                        name="imageUrl"
                                        value={formData.imageUrl}
                                        onChange={handleChange}
                                        required
                                        className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-5 py-4 font-bold text-gray-950 outline-none transition focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100"
                                        placeholder="https://..."
                                    />
                                </label>

                                <label className="block">
                                    <span className="mb-2 block text-xs font-black uppercase tracking-widest text-gray-400">Mô tả</span>
                                    <textarea
                                        name="description"
                                        value={formData.description}
                                        onChange={handleChange}
                                        rows="4"
                                        className="w-full resize-none rounded-2xl border border-gray-200 bg-gray-50 px-5 py-4 font-bold text-gray-950 outline-none transition focus:border-purple-500 focus:bg-white focus:ring-4 focus:ring-purple-100"
                                        placeholder="Mô tả ngắn gọn điểm mạnh của sản phẩm..."
                                    />
                                </label>
                            </div>
                        </div>

                        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm lg:p-8">
                            <div className="mb-6 flex flex-col gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h2 className="text-xl font-black uppercase text-gray-950">Cấu hình & mức giá</h2>
                                    <p className="mt-1 text-sm text-gray-500">Dành cho máy có RAM/SSD/dung lượng/phiên bản khác nhau.</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={addVariant}
                                    className="rounded-2xl bg-purple-600 px-5 py-3 text-sm font-black uppercase text-white shadow-lg transition hover:bg-purple-700"
                                >
                                    + Thêm cấu hình
                                </button>
                            </div>

                            {formData.variants.length === 0 ? (
                                <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-7 text-center">
                                    <p className="font-black text-gray-900">Sản phẩm này chưa có cấu hình riêng</p>
                                    <p className="mt-1 text-sm text-gray-500">Nếu sản phẩm có nhiều phiên bản, bấm “Thêm cấu hình”.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {formData.variants.map((variant, index) => (
                                        <div key={index} className="rounded-2xl border border-purple-100 bg-purple-50/40 p-4">
                                            <div className="mb-4 flex items-center justify-between">
                                                <span className="text-sm font-black uppercase text-purple-700">Cấu hình #{index + 1}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => removeVariant(index)}
                                                    className="rounded-xl bg-red-50 px-3 py-2 text-xs font-black text-red-500 transition hover:bg-red-500 hover:text-white"
                                                >
                                                    Xóa
                                                </button>
                                            </div>

                                            <div className="grid gap-4 md:grid-cols-2">
                                                <label>
                                                    <span className="mb-2 block text-xs font-black uppercase tracking-widest text-gray-400">Tên hiển thị</span>
                                                    <input
                                                        value={variant.name}
                                                        onChange={(e) => updateVariant(index, 'name', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold outline-none focus:border-purple-500"
                                                        placeholder="16GB / 512GB"
                                                    />
                                                </label>
                                                <label>
                                                    <span className="mb-2 block text-xs font-black uppercase tracking-widest text-gray-400">Giá trị lưu</span>
                                                    <input
                                                        value={variant.value}
                                                        onChange={(e) => updateVariant(index, 'value', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold outline-none focus:border-purple-500"
                                                        placeholder="16G/512G"
                                                    />
                                                </label>
                                                <label>
                                                    <span className="mb-2 block text-xs font-black uppercase tracking-widest text-gray-400">Giá cộng thêm</span>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        value={variant.priceDelta}
                                                        onChange={(e) => updateVariant(index, 'priceDelta', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold outline-none focus:border-purple-500"
                                                        placeholder="0"
                                                    />
                                                </label>
                                                <label>
                                                    <span className="mb-2 block text-xs font-black uppercase tracking-widest text-gray-400">Tồn kho cấu hình</span>
                                                    <input
                                                        type="number"
                                                        min="0"
                                                        value={variant.stock}
                                                        onChange={(e) => updateVariant(index, 'stock', e.target.value)}
                                                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold outline-none focus:border-purple-500"
                                                        placeholder="0"
                                                    />
                                                </label>
                                            </div>

                                            <div className="mt-4 rounded-xl bg-white px-4 py-3 text-sm font-bold text-gray-600">
                                                Giá bán cấu hình: <span className="text-purple-600">{(basePrice + Number(variant.priceDelta || 0)).toLocaleString()}đ</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>

                    <aside className="space-y-6">
                        <div className="sticky top-24 space-y-6">
                            <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
                                <h2 className="text-lg font-black uppercase text-gray-950">Phân loại</h2>
                                <div className="mt-5 space-y-4">
                                    <label className="block">
                                        <span className="mb-2 block text-xs font-black uppercase tracking-widest text-gray-400">Thương hiệu</span>
                                        <select
                                            name="sport"
                                            value={formData.sport}
                                            onChange={handleChange}
                                            className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 font-bold outline-none focus:border-purple-500"
                                        >
                                            {sports.map(s => <option key={s} value={s}>{s}</option>)}
                                        </select>
                                    </label>

                                    <label className="block">
                                        <span className="mb-2 block text-xs font-black uppercase tracking-widest text-gray-400">Loại sản phẩm</span>
                                        <select
                                            name="categoryId"
                                            value={formData.category.id}
                                            onChange={handleChange}
                                            className="w-full rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 font-bold outline-none focus:border-purple-500"
                                        >
                                            {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                                        </select>
                                    </label>
                                </div>
                            </div>

                            <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
                                <div className="aspect-[4/3] bg-gray-100">
                                    {formData.imageUrl ? (
                                        <img
                                            src={formData.imageUrl}
                                            alt="Preview"
                                            className="h-full w-full object-cover"
                                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                                        />
                                    ) : (
                                        <div className="flex h-full items-center justify-center text-sm font-bold text-gray-400">Chưa có ảnh</div>
                                    )}
                                </div>
                                <div className="p-5">
                                    <p className="line-clamp-2 font-black text-gray-950">{formData.name || 'Tên sản phẩm'}</p>
                                    <p className="mt-2 text-2xl font-black text-purple-600">{Number(formData.price || 0).toLocaleString()}đ</p>
                                    <p className="mt-2 text-sm font-bold text-gray-500">{formData.category.name} • {formData.sport}</p>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full rounded-2xl bg-purple-600 py-4 text-base font-black uppercase tracking-widest text-white shadow-lg transition hover:bg-purple-700 active:scale-[0.98] disabled:opacity-50"
                            >
                                {submitting ? 'Đang lưu...' : 'Lưu sản phẩm'}
                            </button>
                        </div>
                    </aside>
                </form>
            </div>
        </main>
    );
};

export default ProductForm;
