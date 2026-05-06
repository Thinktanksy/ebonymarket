import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Heart, User, Search, LogOut, Package, ChevronDown, Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';

const CATEGORIES = [
  { label: 'All', path: '/products' },
  { label: '📱 Phones', path: '/products?category=phones' },
  { label: '💻 Electronics', path: '/products?category=electronics' },
  { label: '🖥️ Computing', path: '/products?category=computing' },
  { label: '👗 Fashion', path: '/products?category=fashion' },
  { label: '🏠 Home & Office', path: '/products?category=home-office' },
  { label: '🛒 Groceries', path: '/products?category=groceries' },
  { label: '⚽ Sports', path: '/products?category=sports' },
  { label: '💄 Beauty', path: '/products?category=beauty' },
  { label: '👶 Baby', path: '/products?category=baby' },
  { label: '🚗 Automobile', path: '/products?category=automobile' },
];

export default function Navbar() {
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();
  const { itemCount } = useCart();
  const { count: wishCount } = useWishlist();
  const dropRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => { if (dropRef.current && !dropRef.current.contains(e.target)) setUserOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/products?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-50">
      {/* Main Bar */}
      <div className="bg-brand">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-3">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-1.5 shrink-0">
            <span className="bg-orange text-white font-display font-bold text-lg px-2 py-0.5 rounded-md">E</span>
            <span className="font-display font-bold text-white text-xl">bony<span className="text-orange">Market</span></span>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearch} className="flex-1 flex bg-white rounded-lg overflow-hidden h-10 max-w-2xl">
            <select className="hidden sm:block border-r border-gray-200 bg-gray-50 px-3 text-sm text-gray-700 cursor-pointer focus:outline-none">
              <option>All Categories</option>
              {CATEGORIES.slice(1).map(c => <option key={c.label}>{c.label.replace(/^.+ /, '')}</option>)}
            </select>
            <input
              className="flex-1 px-4 text-sm text-gray-800 focus:outline-none"
              placeholder="Search products, brands and categories..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="submit" className="bg-orange hover:bg-orange-dark px-4 text-white transition-colors">
              <Search size={16} />
            </button>
          </form>

          {/* Nav Icons */}
          <div className="flex items-center gap-1">
            {/* Wishlist */}
            <Link to="/dashboard/wishlist" className="relative flex flex-col items-center text-white/80 hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 transition-colors text-xs gap-1">
              <Heart size={20} />
              <span className="hidden sm:block">Wishlist</span>
              {wishCount > 0 && <span className="absolute top-1 right-2 bg-orange text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{wishCount}</span>}
            </Link>

            {/* Cart */}
            <Link to="/cart" className="relative flex flex-col items-center text-white/80 hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 transition-colors text-xs gap-1">
              <ShoppingCart size={20} />
              <span className="hidden sm:block">Cart</span>
              {itemCount > 0 && <span className="absolute top-1 right-2 bg-orange text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{itemCount}</span>}
            </Link>

            {/* User Menu */}
            {user ? (
              <div className="relative" ref={dropRef}>
                <button onClick={() => setUserOpen(!userOpen)} className="flex flex-col items-center text-white/80 hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 transition-colors text-xs gap-1">
                  <User size={20} />
                  <span className="hidden sm:flex items-center gap-1">{user.name.split(' ')[0]} <ChevronDown size={12} /></span>
                </button>
                {userOpen && (
                  <div className="absolute right-0 top-full mt-1 bg-white rounded-xl shadow-xl border border-gray-100 py-2 w-48 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="font-semibold text-sm text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                    <Link to="/dashboard" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-pale hover:text-orange transition-colors">
                      <User size={15} /> My Account
                    </Link>
                    <Link to="/dashboard/orders" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-700 hover:bg-orange-pale hover:text-orange transition-colors">
                      <Package size={15} /> My Orders
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" onClick={() => setUserOpen(false)} className="flex items-center gap-2 px-4 py-2.5 text-sm text-orange font-semibold hover:bg-orange-pale transition-colors">
                        🛡️ Admin Panel
                      </Link>
                    )}
                    <hr className="my-1" />
                    <button onClick={() => { logout(); setUserOpen(false); }} className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors">
                      <LogOut size={15} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="flex flex-col items-center text-white/80 hover:text-white px-3 py-2 rounded-lg hover:bg-white/10 transition-colors text-xs gap-1">
                <User size={20} />
                <span className="hidden sm:block">Login</span>
              </Link>
            )}

            {/* Sell CTA */}
            <a href="#" className="hidden md:block ml-2 border border-orange text-orange text-xs font-semibold px-3 py-2 rounded-lg hover:bg-orange/10 transition-colors whitespace-nowrap">
              Sell on EM
            </a>
          </div>
        </div>
      </div>

      {/* Category Bar */}
      <div className="bg-brand-light border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 flex overflow-x-auto scrollbar-none">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.label}
              to={cat.path}
              className="px-4 py-2.5 text-sm font-medium text-white/70 hover:text-orange border-b-2 border-transparent hover:border-orange whitespace-nowrap transition-all"
            >
              {cat.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
