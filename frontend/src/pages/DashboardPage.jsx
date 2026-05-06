import { useState, useEffect } from 'react';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { Package, Heart, User, MapPin, LogOut, ChevronRight, Edit2, Trash2, Plus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { orderAPI, userAPI, authAPI } from '../utils/api';
import { formatPrice, formatDate, statusColor } from '../utils/helpers';
import ProductCard from '../components/product/ProductCard';
import toast from 'react-hot-toast';

// ── Sidebar ──────────────────────────────────────────────────
function Sidebar({ active }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = [
    { to: '/dashboard/orders', label: 'My Orders', icon: <Package size={18} /> },
    { to: '/dashboard/wishlist', label: 'Wishlist', icon: <Heart size={18} /> },
    { to: '/dashboard/profile', label: 'Profile', icon: <User size={18} /> },
    { to: '/dashboard/addresses', label: 'Addresses', icon: <MapPin size={18} /> },
  ];
  return (
    <aside className="w-64 shrink-0">
      <div className="bg-white rounded-2xl border border-gray-100 p-5 sticky top-24">
        <div className="flex items-center gap-3 mb-6 pb-5 border-b border-gray-100">
          <div className="w-12 h-12 bg-orange rounded-full flex items-center justify-center text-white font-bold text-lg">
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-bold text-sm truncate">{user?.name}</p>
            <p className="text-xs text-gray-400 truncate">{user?.email}</p>
          </div>
        </div>
        <nav className="space-y-1">
          {links.map(l => (
            <Link key={l.to} to={l.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                ${active === l.to ? 'bg-orange-pale text-orange' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
              {l.icon} {l.label}
            </Link>
          ))}
          <button onClick={() => { logout(); navigate('/'); }}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-50 w-full transition-all">
            <LogOut size={18} /> Logout
          </button>
        </nav>
      </div>
    </aside>
  );
}

// ── Orders Tab ───────────────────────────────────────────────
function OrdersTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const STATUS_TABS = ['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'];

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await orderAPI.getMyOrders({ status: filter });
        setOrders(data.orders);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    load();
  }, [filter]);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await orderAPI.cancel(id);
      toast.success('Order cancelled');
      setOrders(o => o.map(x => x._id === id ? { ...x, status: 'cancelled' } : x));
    } catch (e) { toast.error(e.response?.data?.message || 'Cannot cancel order'); }
  };

  return (
    <div>
      <h2 className="font-display font-bold text-xl mb-4">My Orders</h2>
      <div className="flex gap-2 overflow-x-auto scrollbar-none mb-5">
        {STATUS_TABS.map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize whitespace-nowrap transition-all
              ${filter === s ? 'bg-orange text-white' : 'bg-white border border-gray-200 text-gray-500 hover:border-orange'}`}>
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">{Array(3).fill(0).map((_, i) => <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />)}</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Package size={48} className="mx-auto mb-3 opacity-30" />
          <p className="font-semibold text-gray-600">No orders found</p>
          <Link to="/products" className="mt-3 inline-block text-orange text-sm hover:underline">Start Shopping →</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map(o => (
            <div key={o._id} className="bg-white rounded-xl border border-gray-100 p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="font-bold text-sm">Order #{o.orderNumber}</p>
                  <p className="text-xs text-gray-400">{formatDate(o.createdAt)} · {o.items.length} item(s)</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${statusColor(o.status)}`}>{o.status}</span>
                  {['pending', 'processing'].includes(o.status) && (
                    <button onClick={() => handleCancel(o._id)} className="text-xs text-red-400 hover:text-red-600 border border-red-200 hover:border-red-400 px-2.5 py-1 rounded-full transition-colors">Cancel</button>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-3 mb-3">
                {o.items.slice(0, 3).map(i => (
                  <div key={i._id} className="flex items-center gap-2 text-xs text-gray-600 bg-gray-50 px-3 py-1.5 rounded-lg">
                    <span>📦</span> <span className="max-w-[140px] truncate">{i.name}</span> <span className="text-gray-400">×{i.quantity}</span>
                  </div>
                ))}
                {o.items.length > 3 && <span className="text-xs text-gray-400 py-1.5">+{o.items.length - 3} more</span>}
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-gray-50">
                <p className="font-bold">{formatPrice(o.total)}</p>
                <p className="text-xs text-gray-400">Est. delivery: {o.estimatedDelivery ? formatDate(o.estimatedDelivery) : 'TBD'}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Wishlist Tab ─────────────────────────────────────────────
function WishlistTab() {
  const { items, toggle } = useWishlist();
  const { addItem } = useCart();
  return (
    <div>
      <h2 className="font-display font-bold text-xl mb-4">My Wishlist <span className="text-orange">({items.length})</span></h2>
      {items.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Heart size={48} className="mx-auto mb-3 opacity-30" />
          <p className="font-semibold text-gray-600">Your wishlist is empty</p>
          <Link to="/products" className="mt-3 inline-block text-orange text-sm hover:underline">Browse Products →</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {items.map(p => <ProductCard key={p._id} product={p} />)}
        </div>
      )}
    </div>
  );
}

// ── Profile Tab ──────────────────────────────────────────────
function ProfileTab() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' });
  const [saving, setSaving] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await userAPI.updateProfile(form);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch (e) { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await authAPI.updatePassword(pwForm);
      toast.success('Password changed!');
      setPwForm({ currentPassword: '', newPassword: '' });
    } catch (e) { toast.error(e.response?.data?.message || 'Failed to change password'); }
  };

  return (
    <div className="space-y-6">
      <h2 className="font-display font-bold text-xl">My Profile</h2>

      {/* Profile Form */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="font-bold text-base mb-4">Personal Information</h3>
        <form onSubmit={saveProfile} className="space-y-4">
          {[['name', 'Full Name', 'text'], ['phone', 'Phone Number', 'tel']].map(([k, l, t]) => (
            <div key={k}>
              <label className="block text-sm font-semibold text-gray-600 mb-1.5">{l}</label>
              <input value={form[k]} type={t} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange transition-colors" />
            </div>
          ))}
          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1.5">Email Address</label>
            <input value={user?.email} disabled className="w-full border border-gray-100 rounded-xl px-4 py-3 text-sm bg-gray-50 text-gray-400 cursor-not-allowed" />
          </div>
          <button type="submit" disabled={saving} className="bg-orange hover:bg-orange-dark disabled:opacity-60 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-colors">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Change Password */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="font-bold text-base mb-4">Change Password</h3>
        <form onSubmit={changePassword} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1.5">Current Password</label>
            <input type="password" value={pwForm.currentPassword} onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange transition-colors" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-600 mb-1.5">New Password</label>
            <input type="password" value={pwForm.newPassword} onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange transition-colors" />
          </div>
          <button type="submit" className="bg-brand hover:bg-brand-light text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-colors">
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
}

// ── Addresses Tab ────────────────────────────────────────────
function AddressesTab() {
  const { user, updateUser } = useAuth();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ label: 'Home', fullName: '', phone: '', address: '', city: 'Nairobi', region: 'Nairobi County', isDefault: false });

  const saveAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await userAPI.addAddress(form);
      updateUser({ addresses: data.addresses });
      setAdding(false);
      setForm({ label: 'Home', fullName: '', phone: '', address: '', city: 'Nairobi', region: 'Nairobi County', isDefault: false });
      toast.success('Address saved!');
    } catch (e) { toast.error('Failed to save address'); }
  };

  const deleteAddress = async (id) => {
    try {
      const { data } = await userAPI.deleteAddress(id);
      updateUser({ addresses: data.addresses });
      toast.success('Address removed');
    } catch (e) { toast.error('Failed to remove address'); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-display font-bold text-xl">My Addresses</h2>
        <button onClick={() => setAdding(true)} className="flex items-center gap-1.5 bg-orange text-white text-sm font-semibold px-4 py-2 rounded-xl hover:bg-orange-dark transition-colors">
          <Plus size={16} /> Add Address
        </button>
      </div>

      {/* Add Form */}
      {adding && (
        <div className="bg-white rounded-2xl border border-orange/30 p-6 mb-4">
          <h3 className="font-bold text-base mb-4">New Address</h3>
          <form onSubmit={saveAddress} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[['label', 'Label (e.g. Home, Office)'], ['fullName', 'Full Name'], ['phone', 'Phone'], ['address', 'Street Address']].map(([k, l]) => (
              <div key={k} className={k === 'address' ? 'sm:col-span-2' : ''}>
                <label className="block text-sm font-semibold text-gray-600 mb-1.5">{l}</label>
                <input value={form[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))} required
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange transition-colors" />
              </div>
            ))}
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1.5">City</label>
              <select value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange bg-white">
                {['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-600 mb-1.5">Region</label>
              <input value={form.region} onChange={e => setForm(p => ({ ...p, region: e.target.value }))}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange transition-colors" />
            </div>
            <label className="sm:col-span-2 flex items-center gap-2 text-sm cursor-pointer">
              <input type="checkbox" checked={form.isDefault} onChange={e => setForm(p => ({ ...p, isDefault: e.target.checked }))} className="accent-orange" />
              Set as default address
            </label>
            <div className="sm:col-span-2 flex gap-3">
              <button type="submit" className="bg-orange hover:bg-orange-dark text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-colors">Save Address</button>
              <button type="button" onClick={() => setAdding(false)} className="border border-gray-200 text-gray-600 font-semibold px-6 py-2.5 rounded-xl text-sm hover:border-gray-300 transition-colors">Cancel</button>
            </div>
          </form>
        </div>
      )}

      {/* Existing Addresses */}
      {!user?.addresses?.length && !adding ? (
        <div className="text-center py-16 text-gray-400">
          <MapPin size={48} className="mx-auto mb-3 opacity-30" />
          <p className="font-semibold text-gray-600">No saved addresses</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {user?.addresses?.map(a => (
            <div key={a._id} className={`bg-white rounded-xl border p-4 relative ${a.isDefault ? 'border-orange' : 'border-gray-100'}`}>
              {a.isDefault && <span className="absolute top-3 right-3 bg-orange text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Default</span>}
              <p className="font-bold text-sm mb-1">{a.label}</p>
              <p className="text-sm text-gray-700">{a.fullName}</p>
              <p className="text-sm text-gray-500">{a.address}</p>
              <p className="text-sm text-gray-500">{a.city}, {a.region}</p>
              <p className="text-sm text-gray-500">{a.phone}</p>
              <button onClick={() => deleteAddress(a._id)} className="mt-3 flex items-center gap-1 text-xs text-red-400 hover:text-red-600 transition-colors">
                <Trash2 size={13} /> Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main Dashboard ───────────────────────────────────────────
export default function DashboardPage() {
  const location = useLocation();
  const active = location.pathname.replace(/\/$/, '') || '/dashboard/orders';

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex gap-6">
        <div className="hidden lg:block">
          <Sidebar active={active} />
        </div>
        <div className="flex-1 min-w-0">
          <Routes>
            <Route index element={<OrdersTab />} />
            <Route path="orders" element={<OrdersTab />} />
            <Route path="wishlist" element={<WishlistTab />} />
            <Route path="profile" element={<ProfileTab />} />
            <Route path="addresses" element={<AddressesTab />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
