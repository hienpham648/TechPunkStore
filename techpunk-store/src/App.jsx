import React, { useEffect } from 'react';
import './App.css';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Header from './components/Layout/Header';
import Footer from './components/Layout/Footer';
import ProductList from './features/Catalog/ProductList';
import ProductDetail from './features/Catalog/ProductDetail';
import Login from './features/Auth/Login';
import Register from './features/Auth/Register';
import Profile from './features/Auth/Profile';
import CartPage from './features/Cart/CartPage';
import { CartProvider } from './features/Cart/CartContext';
import CheckoutPage from './features/Checkout/CheckoutPage';
import OrderHistory from './features/Checkout/OrderHistory';
import Payment from './features/Checkout/Payment';
import ChatWidget from './components/AI/ChatWidget';
import LiveChatWidget from './components/Chat/LiveChatWidget';
import BackgroundMusic from './components/Common/BackgroundMusic';
import AmbientParticles from './components/Common/AmbientParticles';
import AdminRoute from './features/Admin/AdminRoute';
import AdminDashboard from './features/Admin/AdminDashboard';
import ProductManager from './features/Admin/ProductManager';
import OrderManager from './features/Admin/OrderManager';
import ProductForm from './features/Admin/ProductForm';

const ScrollToTop = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

function App() {
  return (
    <CartProvider>
      <Router>
        <Toaster position="top-center" reverseOrder={false} />
        <ScrollToTop />

        <div className="flex min-h-screen flex-col bg-gray-100 font-sans text-gray-900 antialiased">
          <Header />

          <main className="flex-grow bg-gray-100">
            <Routes>
              <Route path="/" element={<ProductList />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/payment" element={<Payment />} />
              <Route path="/orders" element={<OrderHistory />} />
              <Route
                path="/admin/dashboard"
                element={
                  <AdminRoute>
                    <AdminDashboard />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/products"
                element={
                  <AdminRoute>
                    <ProductManager />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/orders"
                element={
                  <AdminRoute>
                    <OrderManager />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/products/add"
                element={
                  <AdminRoute>
                    <ProductForm />
                  </AdminRoute>
                }
              />
              <Route
                path="/admin/products/edit/:id"
                element={
                  <AdminRoute>
                    <ProductForm />
                  </AdminRoute>
                }
              />
            </Routes>
          </main>

          <Footer />
          <ChatWidget />
          <LiveChatWidget />
          <BackgroundMusic />
          <AmbientParticles />
        </div>
      </Router>
    </CartProvider>
  );
}

export default App;
