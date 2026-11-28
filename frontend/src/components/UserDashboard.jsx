import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingBag, ShoppingCart, RefreshCw, Package, Search, 
  CheckCircle, AlertCircle, ArrowRight, ShieldCheck, Tag, Plus, Minus,
  Trash2, X, Star, Heart, SlidersHorizontal, Eye, ChevronRight, User,
  Mail, MapPin, Calendar, Clock, CreditCard, Sparkles, Filter, Check,
  ExternalLink, Layers, ArrowLeft
} from 'lucide-react';
import { api } from '../api';
import Modal from './ui/Modal';
import SearchBar from './ui/SearchBar';
import Pagination from './ui/Pagination';
import IntentSearchView from './intelligence/IntentSearchView';

// Curated high-res imagery corresponding to categories
const CATEGORY_IMAGES = {
  Electronics: [
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800&auto=format&fit=crop&q=80'
  ],
  Clothing: [
    'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80'
  ],
  Home: [
    'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=800&auto=format&fit=crop&q=80'
  ],
  Books: [
    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=800&auto=format&fit=crop&q=80'
  ],
  Default: [
    'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=800&auto=format&fit=crop&q=80'
  ]
};

const getProductImage = (product) => {
  if (product?.imageUrl && product.imageUrl.trim().length > 0) {
    return product.imageUrl;
  }
  const cat = product?.category || 'Default';
  const pool = CATEGORY_IMAGES[cat] || CATEGORY_IMAGES.Default;
  const idx = Math.abs(Number(product?.id) || 0) % pool.length;
  return pool[idx];
};

export default function UserDashboard({ user, notify }) {
  // Navigation tabs: 'catalog' | 'cart' | 'orders' | 'profile'
  const [activeTab, setActiveTab] = useState('catalog');

  // Core data states
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  // Filters & Search
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceSort, setPriceSort] = useState('none'); // 'none' | 'low-high' | 'high-low'
  const [stockOnly, setStockOnly] = useState(false);

  // Pagination
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // Selected Product for Detailed Modal View
  const [detailProduct, setDetailProduct] = useState(null);
  const [detailActiveImgIndex, setDetailActiveImgIndex] = useState(0);

  // Selected Order for Order Details Modal
  const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);

  // Persistent Client-Side Cart (backed by localStorage)
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(`mg_cart_${user?.email || 'guest'}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [checkoutLoading, setCheckoutLoading] = useState(false);

  // Sync cart to localStorage whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(`mg_cart_${user?.email || 'guest'}`, JSON.stringify(cart));
    } catch {}
  }, [cart, user?.email]);

  // Fetch Products
  const loadProducts = async () => {
    setLoading(true);
    try {
      const res = await api.getProducts(search, selectedCategory === 'All' ? '' : selectedCategory);
      if (res.success && Array.isArray(res.data)) {
        setProducts(res.data);
      } else if (Array.isArray(res)) {
        setProducts(res);
      }
    } catch {
      notify('Failed to load marketplace catalog', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch Customer Orders
  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await api.getMyOrders();
      if (res.success && Array.isArray(res.data)) {
        setOrders(res.data);
      }
    } catch {
      notify('Failed to load verified orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch Customer Profile details
  const loadUserProfile = async () => {
    try {
      if (user?.email) {
        const res = await api.getUserByEmail(user.email);
        if (res.success && res.data) {
          setUserProfile(res.data);
        }
      }
    } catch {}
  };

  useEffect(() => {
    loadProducts();
    loadOrders();
    loadUserProfile();
  }, []);

  // Cart Operations
  const addToCart = (product, qty = 1) => {
    if (product.quantity <= 0) {
      notify('This item is currently out of stock', 'error');
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        const newQty = Math.min(product.quantity, existing.cartQuantity + qty);
        notify(`Updated ${product.name} quantity to ${newQty}`);
        return prev.map(item => item.id === product.id ? { ...item, cartQuantity: newQty } : item);
      } else {
        notify(`Added "${product.name}" to your shopping cart`);
        return [...prev, { ...product, cartQuantity: Math.min(product.quantity, qty) }];
      }
    });
  };

  const updateCartQuantity = (productId, delta) => {
    setCart(prev => {
      return prev.map(item => {
        if (item.id === productId) {
          const target = item.cartQuantity + delta;
          const valid = Math.max(1, Math.min(item.quantity, target));
          return { ...item, cartQuantity: valid };
        }
        return item;
      });
    });
  };

  const removeFromCart = (productId) => {
    setCart(prev => prev.filter(item => item.id !== productId));
    notify('Item removed from cart');
  };

  const clearCart = () => {
    setCart([]);
  };

  // Checkout Entire Cart Sequentially against Order Service
  const handleCheckoutCart = async () => {
    if (cart.length === 0) return;
    setCheckoutLoading(true);
    let successCount = 0;
    let failedCount = 0;

    for (const item of cart) {
      try {
        const res = await api.placeOrder({ productId: item.id, quantity: item.cartQuantity });
        if (res.success) {
          successCount++;
        } else {
          failedCount++;
        }
      } catch {
        failedCount++;
      }
    }

    setCheckoutLoading(false);
    if (successCount > 0) {
      notify(`Order placed for ${successCount} item(s)! Check Order History.`);
      clearCart();
      loadProducts();
      loadOrders();
      setActiveTab('orders');
    } else {
      notify('Could not process order checkout. Circuit breaker triggered or stock depleted.', 'error');
    }
  };

  // Instant Buy Single Item
  const handleInstantBuy = async (product, qty = 1) => {
    try {
      const res = await api.placeOrder({ productId: product.id, quantity: qty });
      if (res.success) {
        notify(`Instant Order Placed! Order ID #${res.data.id} • $${res.data.totalPrice.toFixed(2)}`);
        setDetailProduct(null);
        loadProducts();
        loadOrders();
        setActiveTab('orders');
      } else {
        notify(res.message || 'Transaction could not be completed', 'error');
      }
    } catch {
      notify('Order processing error. Resilience4j circuit check failed.', 'error');
    }
  };

  // Filter & Sort Logic
  const categoriesList = useMemo(() => {
    const cats = new Set(['Electronics', 'Computing Accessories', 'Lifestyle', 'Home and Appliances']);
    products.forEach(p => { if (p.category) cats.add(p.category); });
    return ['All', ...Array.from(cats)];
  }, [products]);

  let filtered = products.filter(p => {
    const matchesSearch = p.name?.toLowerCase().includes(search.toLowerCase()) || 
                          p.description?.toLowerCase().includes(search.toLowerCase());
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesStock = !stockOnly || p.quantity > 0;
    return matchesSearch && matchesCat && matchesStock;
  });

  if (priceSort === 'low-high') {
    filtered.sort((a, b) => a.price - b.price);
  } else if (priceSort === 'high-low') {
    filtered.sort((a, b) => b.price - a.price);
  }

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  // Cart Metrics
  const cartItemCount = cart.reduce((acc, item) => acc + item.cartQuantity, 0);
  const cartSubtotal = cart.reduce((acc, item) => acc + (item.price * item.cartQuantity), 0);
  const cartTax = cartSubtotal * 0.08;
  const cartTotal = cartSubtotal + cartTax;

  // Lifetime metrics
  const totalLifetimeSpent = orders.reduce((acc, o) => acc + (o.totalPrice || 0), 0);

  return (
    <div style={{ maxWidth: '1360px', margin: '28px auto', padding: '0 24px 80px' }}>
      
      {/* =========================================================================
          WORKSPACE HEADER & DYNAMIC NAVIGATION DOCK
          ========================================================================= */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: '24px 32px', 
          marginBottom: '28px', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          flexWrap: 'wrap', 
          gap: '20px' 
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '6px' }}>
            <span style={{ 
              width: 10, height: 10, borderRadius: '50%', 
              backgroundColor: 'var(--emerald-400)', 
              boxShadow: '0 0 10px var(--emerald-400)' 
            }} />
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, letterSpacing: '-0.5px' }}>
              Customer Commerce Workspace
            </h1>
            <span className="badge badge-blue">ENTERPRISE CLIENT</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
            Authenticated as <strong style={{ color: 'var(--text-primary)' }}>{user?.email}</strong> • Direct microservice order dispatch
          </p>
        </div>

        {/* Sophisticated Segmented Control Dock */}
        <div style={{ 
          display: 'flex', 
          background: 'var(--bg-elevated)', 
          padding: '4px', 
          borderRadius: 'var(--r-lg)',
          border: '1px solid var(--border-subtle)',
          gap: '4px'
        }}>
          {[
            { id: 'catalog', label: 'Explore Catalog', icon: ShoppingBag, count: null },
            { id: 'intent', label: 'Intent Search', icon: Sparkles, count: 'AI', isAi: true },
            { id: 'cart', label: 'Cart', icon: ShoppingCart, count: cartItemCount },
            { id: 'orders', label: 'Track Orders', icon: Package, count: orders.length },
            { id: 'profile', label: 'Client Profile', icon: User, count: null }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '9px 18px',
                  fontSize: '13px',
                  fontWeight: 600,
                  borderRadius: 'var(--r-md)',
                  backgroundColor: isActive 
                    ? tab.isAi ? 'rgba(168, 85, 247, 0.2)' : 'var(--bg-overlay)' 
                    : 'transparent',
                  color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                  border: `1px solid ${isActive ? tab.isAi ? 'rgba(168, 85, 247, 0.4)' : 'var(--border-normal)' : 'transparent'}`,
                  boxShadow: isActive ? 'var(--shadow-sm)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  transition: 'all 0.2s ease'
                }}
              >
                <Icon size={16} color={isActive ? tab.isAi ? '#c084fc' : 'var(--blue-400)' : 'var(--text-tertiary)'} />
                <span>{tab.label}</span>
                {tab.count !== null && (typeof tab.count === 'string' || tab.count > 0) && (
                  <span style={{
                    fontSize: '10px',
                    fontWeight: 800,
                    padding: '2px 7px',
                    borderRadius: 'var(--r-full)',
                    backgroundColor: tab.isAi ? 'rgba(168, 85, 247, 0.25)' : isActive ? 'var(--blue-400)' : 'rgba(255,255,255,0.08)',
                    color: tab.isAi ? '#c084fc' : isActive ? '#060911' : 'var(--text-primary)'
                  }}>
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* =========================================================================
          VIEW 1: PRODUCT CATALOG & DISCOVERY
          ========================================================================= */}
      {activeTab === 'catalog' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
          
          {/* Natural Intent Discovery Quick Banner */}
          <div style={{
            background: 'linear-gradient(135deg, rgba(88, 28, 135, 0.25) 0%, rgba(14, 27, 49, 0.4) 100%)',
            border: '1px solid rgba(168, 85, 247, 0.3)',
            borderRadius: 'var(--r-xl)',
            padding: '16px 20px',
            marginBottom: '20px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--r-md)',
                backgroundColor: 'rgba(168, 85, 247, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#c084fc'
              }}>
                <Sparkles size={18} />
              </div>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Looking for a specific setup? Try MarketGrid Intent Engine
                </div>
                <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  State your requirements naturally (e.g. "Developer laptop under $1500 with 16GB RAM")
                </div>
              </div>
            </div>

            <button
              className="btn-primary"
              onClick={() => setActiveTab('intent')}
              style={{
                fontSize: '12px',
                padding: '8px 16px',
                background: 'linear-gradient(135deg, #9333ea 0%, #3b82f6 100%)',
                borderColor: '#a855f7'
              }}
            >
              <Sparkles size={14} />
              <span>Launch Intent Search</span>
            </button>
          </div>

          {/* Top Filter and Discovery Toolbar */}
          <div 
            className="glass-panel" 
            style={{ 
              padding: '20px 24px', 
              marginBottom: '26px', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center', 
              flexWrap: 'wrap', 
              gap: '16px' 
            }}
          >
            {/* Category Pills */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginRight: '4px' }}>
                Category:
              </span>
              {categoriesList.map(cat => (
                <button
                  key={cat}
                  onClick={() => { setSelectedCategory(cat); setPage(1); }}
                  style={{
                    padding: '6px 14px',
                    fontSize: '12px',
                    fontWeight: 600,
                    borderRadius: 'var(--r-full)',
                    backgroundColor: selectedCategory === cat ? 'rgba(56, 189, 248, 0.15)' : 'var(--bg-elevated)',
                    color: selectedCategory === cat ? 'var(--blue-400)' : 'var(--text-secondary)',
                    border: `1px solid ${selectedCategory === cat ? 'var(--blue-400)' : 'var(--border-subtle)'}`,
                    transition: 'all 0.18s ease'
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Search and Secondary Controls */}
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <SearchBar 
                value={search} 
                onChange={setSearch} 
                onSearch={() => setPage(1)} 
                placeholder="Search catalog by name or keywords..." 
              />

              {/* Price Sort Selector */}
              <select 
                value={priceSort} 
                onChange={e => setPriceSort(e.target.value)} 
                style={{ width: '150px', padding: '10px 12px', fontSize: '13px' }}
              >
                <option value="none">Sort: Default</option>
                <option value="low-high">Price: Low to High</option>
                <option value="high-low">Price: High to Low</option>
              </select>

              {/* In-Stock Toggle */}
              <button
                className="btn-secondary"
                onClick={() => setStockOnly(!stockOnly)}
                style={{
                  padding: '9px 14px',
                  fontSize: '12px',
                  backgroundColor: stockOnly ? 'rgba(52, 211, 153, 0.12)' : 'transparent',
                  borderColor: stockOnly ? 'var(--emerald-400)' : 'var(--border-subtle)',
                  color: stockOnly ? 'var(--emerald-400)' : 'var(--text-secondary)'
                }}
              >
                <Check size={14} style={{ opacity: stockOnly ? 1 : 0.3 }} /> In Stock Only
              </button>

              <button className="btn-secondary" onClick={loadProducts} title="Sync catalog">
                <RefreshCw size={14} />
              </button>
            </div>
          </div>

          {/* Catalog Grid */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '100px 0', color: 'var(--text-secondary)' }}>
              <RefreshCw size={32} className="spin" style={{ margin: '0 auto 16px', display: 'block', color: 'var(--blue-400)' }} />
              <div style={{ fontSize: '16px', fontWeight: 600 }}>Querying Product Microservice...</div>
              <div style={{ fontSize: '13px', color: 'var(--text-tertiary)', marginTop: '4px' }}>Port :8083 via Reactive API Gateway</div>
            </div>
          ) : paginated.length === 0 ? (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '80px 24px' }}>
              <ShoppingBag size={48} color="var(--text-tertiary)" style={{ margin: '0 auto 16px' }} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>
                No Products Match Selection
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>
                Try adjusting your search criteria or reset categories.
              </p>
              <button className="btn-primary" onClick={() => { setSearch(''); setSelectedCategory('All'); setStockOnly(false); }}>
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fill, minmax(295px, 1fr))', 
                gap: '24px' 
              }}>
                {paginated.map(p => {
                  const imgUrl = getProductImage(p);
                  const isAvailable = p.quantity > 0;
                  return (
                    <motion.div 
                      key={p.id} 
                      whileHover={{ y: -4, borderColor: 'var(--border-normal)' }}
                      className="glass-panel" 
                      style={{ 
                        overflow: 'hidden', 
                        display: 'flex', 
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        border: '1px solid var(--border-subtle)'
                      }}
                    >
                      {/* Product Visual Container with Aspect Ratio */}
                      <div 
                        style={{ position: 'relative', height: '200px', cursor: 'pointer', overflow: 'hidden' }}
                        onClick={() => setDetailProduct(p)}
                      >
                        <img 
                          src={imgUrl} 
                          alt={p.name}
                          style={{ 
                            width: '100%', height: '100%', objectFit: 'cover',
                            transition: 'transform 0.4s ease'
                          }} 
                          onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'}
                          onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
                        />
                        <div style={{ 
                          position: 'absolute', inset: 0, 
                          background: 'linear-gradient(to top, rgba(10, 22, 40, 0.9) 0%, transparent 60%)' 
                        }} />

                        {/* Category & Stock Badges */}
                        <div style={{ position: 'absolute', top: 12, left: 12 }}>
                          <span className="badge badge-violet">{p.category || 'General'}</span>
                        </div>
                        <div style={{ position: 'absolute', top: 12, right: 12 }}>
                          <span className={`badge ${isAvailable ? 'badge-emerald' : 'badge-rose'}`}>
                            {isAvailable ? `${p.quantity} In Stock` : 'Out of Stock'}
                          </span>
                        </div>

                        {/* Quick View Button overlay */}
                        <div style={{ 
                          position: 'absolute', bottom: 12, right: 12, 
                          backgroundColor: 'rgba(2, 4, 10, 0.7)', padding: '6px 10px', 
                          borderRadius: 'var(--r-md)', display: 'flex', alignItems: 'center', gap: '6px',
                          fontSize: '11px', color: 'var(--text-primary)'
                        }}>
                          <Eye size={13} /> View Details
                        </div>
                      </div>

                      {/* Content Section */}
                      <div style={{ padding: '20px', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <div>
                          <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', fontFamily: 'var(--font-mono)', marginBottom: '4px' }}>
                            SKU #{p.id} • MERCHANT #{p.vendorId}
                          </div>
                          <h3 
                            style={{ 
                              fontFamily: 'var(--font-display)', 
                              fontSize: '17px', 
                              fontWeight: 700, 
                              marginBottom: '8px', 
                              lineHeight: 1.3,
                              cursor: 'pointer' 
                            }}
                            onClick={() => setDetailProduct(p)}
                          >
                            {p.name}
                          </h3>
                          <p style={{ 
                            color: 'var(--text-secondary)', 
                            fontSize: '13px', 
                            lineHeight: 1.5, 
                            marginBottom: '18px',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden'
                          }}>
                            {p.description || 'Verified enterprise merchant listing with guaranteed stock allocation.'}
                          </p>
                        </div>

                        {/* Price and Action Strip */}
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'center', 
                          paddingTop: '16px', 
                          borderTop: '1px solid var(--border-faint)' 
                        }}>
                          <div>
                            <span style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Price</span>
                            <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)' }}>
                              ${p.price?.toFixed(2)}
                            </div>
                          </div>

                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button
                              className="btn-secondary"
                              style={{ padding: '8px 12px' }}
                              disabled={!isAvailable}
                              onClick={() => addToCart(p, 1)}
                              title="Add to Shopping Cart"
                            >
                              <ShoppingCart size={15} />
                            </button>
                            <button
                              className="btn-primary"
                              style={{ padding: '8px 14px', fontSize: '13px' }}
                              disabled={!isAvailable}
                              onClick={() => handleInstantBuy(p, 1)}
                            >
                              Buy Now
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Pagination Component */}
              <Pagination 
                page={page} 
                totalItems={filtered.length} 
                pageSize={pageSize} 
                onChange={setPage} 
              />
            </>
          )}

        </motion.div>
      )}

      {/* =========================================================================
          VIEW 1.5: MARKETGRID INTENT ENGINE (AI NATURAL PRODUCT DISCOVERY)
          ========================================================================= */}
      {activeTab === 'intent' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
          <IntentSearchView 
            onAddToCart={addToCart} 
            notify={notify} 
          />
        </motion.div>
      )}

      {/* =========================================================================
          VIEW 2: SHOPPING CART & CHECKOUT
          ========================================================================= */}
      {activeTab === 'cart' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
          <div style={{ marginBottom: '24px' }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 800 }}>Shopping Cart Workspace</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
              Review items before atomic order placement through the Order Microservice
            </p>
          </div>

          {cart.length === 0 ? (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '80px 24px' }}>
              <ShoppingCart size={48} color="var(--text-tertiary)" style={{ margin: '0 auto 16px' }} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>
                Your Cart is Empty
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '24px' }}>
                Explore active catalog listings to add verified merchant items to your order.
              </p>
              <button className="btn-primary" onClick={() => setActiveTab('catalog')}>
                Explore Products Catalog
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '32px', alignItems: 'start' }}>
              
              {/* Cart Items List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {cart.map(item => {
                  const imgUrl = getProductImage(item);
                  return (
                    <div 
                      key={item.id} 
                      className="glass-panel" 
                      style={{ padding: '20px', display: 'flex', gap: '20px', alignItems: 'center' }}
                    >
                      <img 
                        src={imgUrl} 
                        alt={item.name} 
                        style={{ width: 84, height: 84, borderRadius: 'var(--r-md)', objectFit: 'cover' }} 
                      />

                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '4px' }}>
                          <h4 style={{ fontSize: '16px', fontWeight: 700 }}>{item.name}</h4>
                          <span style={{ fontSize: '16px', fontWeight: 800, color: 'var(--blue-400)' }}>
                            ${(item.price * item.cartQuantity).toFixed(2)}
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '12px' }}>
                          ${item.price?.toFixed(2)} / unit • Max Stock: {item.quantity} units
                        </div>

                        {/* Stepper and Delete Strip */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <button
                              className="btn-secondary"
                              onClick={() => updateCartQuantity(item.id, -1)}
                              disabled={item.cartQuantity <= 1}
                              style={{ padding: '6px 10px' }}
                            >
                              <Minus size={13} />
                            </button>
                            <span style={{ fontSize: '14px', fontWeight: 700, padding: '0 8px' }}>
                              {item.cartQuantity}
                            </span>
                            <button
                              className="btn-secondary"
                              onClick={() => updateCartQuantity(item.id, 1)}
                              disabled={item.cartQuantity >= item.quantity}
                              style={{ padding: '6px 10px' }}
                            >
                              <Plus size={13} />
                            </button>
                          </div>

                          <button 
                            className="btn-ghost" 
                            onClick={() => removeFromCart(item.id)}
                            style={{ color: 'var(--rose-400)', padding: '6px' }}
                            title="Remove item"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '8px' }}>
                  <button className="btn-secondary" onClick={() => setActiveTab('catalog')}>
                    <ArrowLeft size={15} /> Continue Shopping
                  </button>
                  <button className="btn-ghost" onClick={clearCart} style={{ color: 'var(--rose-400)' }}>
                    Empty Cart
                  </button>
                </div>
              </div>

              {/* Order Summary Checkout Card */}
              <div className="glass-panel" style={{ padding: '28px' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '18px', fontWeight: 800, marginBottom: '20px' }}>
                  Order Summary
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-secondary)' }}>
                    <span>Subtotal ({cartItemCount} items)</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>${cartSubtotal.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-secondary)' }}>
                    <span>Estimated Sales Tax (8%)</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>${cartTax.toFixed(2)}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: 'var(--text-secondary)' }}>
                    <span>PostgreSQL Bounded Transaction</span>
                    <span style={{ color: 'var(--emerald-400)', fontWeight: 600 }}>Included</span>
                  </div>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    fontSize: '18px', 
                    fontWeight: 800, 
                    paddingTop: '16px', 
                    borderTop: '1px solid var(--border-normal)' 
                  }}>
                    <span>Total Due</span>
                    <span style={{ color: 'var(--blue-400)' }}>${cartTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button 
                  className="btn-primary" 
                  style={{ width: '100%', padding: '14px', fontSize: '15px' }}
                  onClick={handleCheckoutCart}
                  disabled={checkoutLoading}
                >
                  {checkoutLoading ? 'Processing Checkout...' : `Confirm & Place Orders ($${cartTotal.toFixed(2)})`}
                </button>

                <div style={{ marginTop: '16px', fontSize: '11px', color: 'var(--text-tertiary)', textAlign: 'center', lineHeight: 1.5 }}>
                  <ShieldCheck size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: 4, color: 'var(--emerald-400)' }} />
                  Guarded by Resilience4j circuit breakers and JWT verification
                </div>
              </div>

            </div>
          )}
        </motion.div>
      )}

      {/* =========================================================================
          VIEW 3: VERIFIED ORDERS & TIMELINE TRACKING
          ========================================================================= */}
      {activeTab === 'orders' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '14px' }}>
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 800 }}>Order History & Verification</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                Immutable records committed to Order Service database (:8084)
              </p>
            </div>

            <button className="btn-secondary" onClick={loadOrders}>
              <RefreshCw size={14} /> Refresh Records
            </button>
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-secondary)' }}>
              Retrieving orders from Order Microservice...
            </div>
          ) : orders.length === 0 ? (
            <div className="glass-panel" style={{ textAlign: 'center', padding: '80px 24px' }}>
              <Package size={48} color="var(--text-tertiary)" style={{ margin: '0 auto 16px' }} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '20px', fontWeight: 700, marginBottom: '8px' }}>
                No Verified Orders Found
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginBottom: '20px' }}>
                Place your first instant order or checkout your shopping cart.
              </p>
              <button className="btn-primary" onClick={() => setActiveTab('catalog')}>
                Browse Products
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {orders.map(order => (
                <div key={order.id} className="glass-panel" style={{ padding: '24px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{ 
                        width: 44, height: 44, borderRadius: 'var(--r-md)', 
                        background: 'rgba(56, 189, 248, 0.12)', 
                        color: 'var(--blue-400)', 
                        display: 'flex', alignItems: 'center', justifyContent: 'center' 
                      }}>
                        <Package size={22} />
                      </div>
                      <div>
                        <div style={{ fontSize: '17px', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>
                          ORDER #{order.id}
                        </div>
                        <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>
                          Status: <span className="badge badge-emerald">{order.status || 'CONFIRMED'}</span>
                        </div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--blue-400)' }}>
                        ${order.totalPrice?.toFixed(2)}
                      </div>
                      <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>
                        Verified ACID Transaction
                      </div>
                    </div>
                  </div>

                  {/* Order Details Strip */}
                  <div style={{ 
                    background: 'var(--bg-elevated)', 
                    padding: '16px 20px', 
                    borderRadius: 'var(--r-md)', 
                    border: '1px solid var(--border-subtle)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px'
                  }}>
                    <div>
                      <div style={{ fontSize: '15px', fontWeight: 700, marginBottom: '2px' }}>
                        {order.productName || `Product SKU #${order.productId}`}
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                        Quantity: {order.quantity} unit(s) • Unit Price: ${order.price?.toFixed(2) || '—'}
                      </div>
                    </div>

                    <button 
                      className="btn-secondary" 
                      style={{ padding: '8px 14px', fontSize: '12px' }}
                      onClick={() => setSelectedOrderDetails(order)}
                    >
                      <Eye size={14} /> View Order Receipt
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* =========================================================================
          VIEW 4: CLIENT PROFILE & AUDIT METRICS
          ========================================================================= */}
      {activeTab === 'profile' && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }}>
          <div style={{ maxWidth: '840px', margin: '0 auto' }}>
            <div className="glass-panel" style={{ padding: '36px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '28px', borderBottom: '1px solid var(--border-faint)', paddingBottom: '24px' }}>
                <div style={{ 
                  width: 64, height: 64, borderRadius: '50%', 
                  background: 'var(--gradient-blue)', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '24px', fontWeight: 800, color: '#060911'
                }}>
                  {user?.email?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div>
                  <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 800 }}>
                    {userProfile?.name || 'Verified Customer'}
                  </h2>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    <Mail size={14} /> {user?.email}
                    <span style={{ color: 'var(--text-tertiary)' }}>•</span>
                    <span className="badge badge-blue">{user?.role || 'USER'}</span>
                  </div>
                </div>
              </div>

              {/* Profile Metrics Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
                <div style={{ background: 'var(--bg-elevated)', padding: '18px', borderRadius: 'var(--r-md)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Total Purchases</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, color: 'var(--blue-400)' }}>
                    ${totalLifetimeSpent.toFixed(2)}
                  </div>
                </div>

                <div style={{ background: 'var(--bg-elevated)', padding: '18px', borderRadius: 'var(--r-md)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Completed Orders</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, color: 'var(--emerald-400)' }}>
                    {orders.length}
                  </div>
                </div>

                <div style={{ background: 'var(--bg-elevated)', padding: '18px', borderRadius: 'var(--r-md)', border: '1px solid var(--border-subtle)' }}>
                  <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>Saved In Cart</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', fontWeight: 800, color: 'var(--violet-400)' }}>
                    {cartItemCount} items
                  </div>
                </div>
              </div>

              <div style={{ background: 'var(--bg-elevated)', padding: '20px', borderRadius: 'var(--r-md)', border: '1px solid var(--border-subtle)' }}>
                <h4 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '6px' }}>Security & Authorization Status</h4>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '16px' }}>
                  Your identity is cryptographically signed using an HMAC-SHA256 JWT bearer token validated by the Spring Cloud Gateway at port :8089.
                </p>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="btn-secondary" onClick={() => setActiveTab('orders')}>
                    View Orders History
                  </button>
                  <button className="btn-primary" onClick={() => setActiveTab('catalog')}>
                    Explore Marketplace
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* =========================================================================
          MODAL 1: RICH PRODUCT DETAILS MODAL & GALLERY
          ========================================================================= */}
      <Modal 
        isOpen={!!detailProduct} 
        onClose={() => setDetailProduct(null)} 
        title={detailProduct?.name || 'Product Details'}
        subtitle={`SKU #${detailProduct?.id} • Category: ${detailProduct?.category || 'General'}`}
        size="lg"
      >
        {detailProduct && (
          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.4fr', gap: '28px', alignItems: 'start' }}>
            
            {/* Gallery Side */}
            <div>
              <div style={{ height: '280px', borderRadius: 'var(--r-lg)', overflow: 'hidden', marginBottom: '12px', border: '1px solid var(--border-subtle)' }}>
                <img 
                  src={getProductImage(detailProduct)} 
                  alt={detailProduct.name} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                />
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                {[0, 1, 2].map((idx) => (
                  <div 
                    key={idx} 
                    style={{ 
                      width: 60, height: 60, borderRadius: 'var(--r-md)', overflow: 'hidden', 
                      border: '1px solid var(--border-normal)', opacity: 0.85 
                    }}
                  >
                    <img src={getProductImage(detailProduct)} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ))}
              </div>
            </div>

            {/* Product Meta & Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              <div>
                <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>
                  Merchant ID #{detailProduct.vendorId}
                </div>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '24px', fontWeight: 800 }}>
                  {detailProduct.name}
                </h3>
                <div style={{ fontSize: '28px', fontWeight: 800, color: 'var(--blue-400)', marginTop: '8px' }}>
                  ${detailProduct.price?.toFixed(2)}
                </div>
              </div>

              <div style={{ background: 'var(--bg-elevated)', padding: '16px', borderRadius: 'var(--r-md)', border: '1px solid var(--border-subtle)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Availability Status:</span>
                  <span style={{ color: detailProduct.quantity > 0 ? 'var(--emerald-400)' : 'var(--rose-400)', fontWeight: 700 }}>
                    {detailProduct.quantity > 0 ? `${detailProduct.quantity} units in stock` : 'Out of Stock'}
                  </span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Stock Service:</span>
                  <span style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>marketgrid-product (:8083)</span>
                </div>
              </div>

              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '6px' }}>Description</h4>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                  {detailProduct.description || 'Verified merchant item guaranteed across the distributed cluster. Backed by transactional ACID stock deduction.'}
                </p>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
                <button 
                  className="btn-secondary" 
                  style={{ flex: 1, padding: '12px' }}
                  disabled={detailProduct.quantity <= 0}
                  onClick={() => { addToCart(detailProduct, 1); setDetailProduct(null); }}
                >
                  <ShoppingCart size={16} /> Add to Cart
                </button>
                <button 
                  className="btn-primary" 
                  style={{ flex: 1.2, padding: '12px' }}
                  disabled={detailProduct.quantity <= 0}
                  onClick={() => handleInstantBuy(detailProduct, 1)}
                >
                  Instant Buy Now
                </button>
              </div>
            </div>

          </div>
        )}
      </Modal>

      {/* =========================================================================
          MODAL 2: DETAILED ORDER RECEIPT MODAL
          ========================================================================= */}
      <Modal
        isOpen={!!selectedOrderDetails}
        onClose={() => setSelectedOrderDetails(null)}
        title="Transaction Receipt"
        subtitle={`Order Verification #${selectedOrderDetails?.id}`}
        size="sm"
      >
        {selectedOrderDetails && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ textAlign: 'center', padding: '12px 0 20px', borderBottom: '1px solid var(--border-faint)' }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', backgroundColor: 'rgba(52, 211, 153, 0.12)', color: 'var(--emerald-400)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <CheckCircle size={28} />
              </div>
              <h3 style={{ fontSize: '20px', fontWeight: 800 }}>Order Confirmed</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Transaction ID: #{selectedOrderDetails.id}</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Product:</span>
                <strong style={{ color: 'var(--text-primary)' }}>{selectedOrderDetails.productName || `SKU #${selectedOrderDetails.productId}`}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Quantity:</span>
                <span style={{ color: 'var(--text-primary)' }}>{selectedOrderDetails.quantity} unit(s)</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Unit Price:</span>
                <span style={{ color: 'var(--text-primary)' }}>${selectedOrderDetails.price?.toFixed(2) || '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Status:</span>
                <span className="badge badge-emerald">{selectedOrderDetails.status || 'CONFIRMED'}</span>
              </div>
              <div style={{ 
                display: 'flex', justifyContent: 'space-between', fontSize: '17px', fontWeight: 800, 
                paddingTop: '12px', borderTop: '1px solid var(--border-normal)' 
              }}>
                <span>Total Amount:</span>
                <span style={{ color: 'var(--blue-400)' }}>${selectedOrderDetails.totalPrice?.toFixed(2)}</span>
              </div>
            </div>

            <button 
              className="btn-secondary" 
              style={{ marginTop: '12px', padding: '12px' }} 
              onClick={() => setSelectedOrderDetails(null)}
            >
              Close Receipt
            </button>
          </div>
        )}
      </Modal>

    </div>
  );
}
