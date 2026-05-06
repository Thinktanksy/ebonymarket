import { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Package, ShoppingBag, Users, BarChart2, Plus, Trash2, Edit2, Check } from 'lucide-react';
import { productAPI, orderAPI, userAPI, categoryAPI } from '../utils/api';
import { formatPrice, formatDate, statusColor } from '../utils/helpers';
import toast from 'react-hot-toast';

// ── Admin Sidebar ────────────────────────────────────────────
function AdminSidebar({ active }) {
  const links = [
    { to: '/admin', label: 'Dashboard', icon: <BarChart2 size={18} /> },
    { to: '/admin/products', label: 'Products', icon: <Package size={18} /> },
    { to: '/admin/orders', label: 'Orders', icon: <ShoppingBag size={18} /> },
    { to: '/admin/users', label: 'Users', icon: <Users size={18} /> },
  ];
  return (
    <aside className="w-56 shrink-0">
      <div className="bg-brand rounded-2xl p-5 sticky top-24">
        <p className="text-orange font-display font-bold text-sm mb-4 uppercase tracking-wider">Admin Panel</p>
        <nav className="space-y-1">
          {links.map(l => (
            <Link key={l.to} to={l.to}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all
                ${active === l.to ? 'bg-orange text-white' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}>
              {l.icon} {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
}

// ── Admin Dashboard (stats) ───────────────────────────────────
function AdminDashboard() {
  const [stats, setStats] = useState({ products: 0, orders: 0, users: 0, revenue: 0 });
  useEffect(() => {
    Promise.all([
      productAPI.getAll({ limit: 1 }),
      orderAPI.getAll({ limit: 1 }),
      userAPI.getAll(),
    ]).then(([p, o, u]) => {
      const revenue = 0; // would compute from orders in real app
      setStats({ products: p.data.total, orders: o.data.total, users: u.data.users.length, revenue });
    }).catch(() => {});
  }, []);

  const cards = [
    { label: 'Total Products', value: stats.products, icon: '📦', color: 'bg-blue-50 text-blue-600' },
    { label: 'Total Orders', value: stats.orders, icon: '🛒', color: 'bg-green-50 text-green-600' },
    { label: 'Registered Users', value: stats.users, icon: '👤', color: 'bg-purple-50 text-purple-600' },
    { label: 'Est. Revenue', value: 'Ksh —', icon: '💰', color: 'bg-orange-50 text-orange-600' },
  ];

  return (
    <div>
      <h2 className="font-display font-bold text-xl mb-5">Admin Dashboard</h2>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map(c => (
          <div key={c.label} className="bg-white rounded-xl border border-gray-100 p-5">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl mb-3 ${c.color}`}>{c.icon}</div>
            <p className="font-display font-bold text-2xl">{c.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{c.label}</p>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl border border-gray-100 p-6 text-center text-gray-400">
        <BarChart2 size={40} className="mx-auto mb-2 opacity-30" />
        <p className="text-sm">Charts & analytics — connect a real MongoDB Atlas Charts or use Recharts here</p>
      </div>
    </div>
  );
}

// ── Admin Products ───────────────────────────────────────────
function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cats, setCats] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({ name: '', brand: '', price: '', originalPrice: '', discount: '', stock: '', category: '', description: '', isExpress: false, isFeatured: false, isFlashSale: false });

  useEffect(() => {
    Promise.all([productAPI.getAll({ limit: 50 }), categoryAPI.getAll()])
      .then(([p, c]) => { setProducts(p.data.products); setCats(c.data.categories); })
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    const slug = form.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    try {
      if (editId) {
        const { data } = await productAPI.update(editId, { ...form, slug });
        setProducts(p => p.map(x => x._id === editId ? data.product : x));
        toast.success('Product updated');
      } else {
        const { data } = await productAPI.create({ ...form, slug });
        setProducts(p => [data.product, ...p]);
        toast.success('Product created');
      }
      setShowForm(false); setEditId(null);
    } catch (e) { toast.error(e.response?.data?.message || 'Error saving product'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this product?')) return;
    try {
      await productAPI.delete(id);
      setProducts(p => p.filter(x => x._id !== id));
      toast.success('Product removed');
    } catch (e) { toast.error('Failed to remove product'); }
  };

  const openEdit = (p) => {
    setForm({ name: p.name, brand: p.brand, price: p.price, originalPrice: p.originalPrice || '', discount: p.discount || '', stock: p.stock, category: p.category?._id || '', description: p.description, isExpress: p.isExpress, isFeatured: p.isFeatured, isFlashSale: p.isFlashSale });
    setEditId(p._id);
    setShowForm(true);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-5">
        <h2 className="font-display font-bold text-xl">Products <span className="text-gray-400 text-base font-sans font-normal">({products.length})</span></h2>
        <button onClick={() => { setShowForm(true); setEditId(null); setForm({ name: '', brand: '', price: '', originalPrice: '', discount: '', stock: '', category: cats[0]?._id || '', description: '', isExpress: false, isFeatured: false, isFlashSale: false }); }}
          className="flex items-center gap-1.5 bg-orange text-white text-sm font-bold px-4 py-2.5 rounded-xl hover:bg-orange-dark transition-colors">
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center px-4 py-8 overflow-y-auto">
          <div className="bg-white rounded-2xl p-7 w-full max-w-2xl">
            <h3 className="font-display font-bold text-lg mb-5">{editId ? 'Edit Product' : 'New Product'}</h3>
            <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[['name', 'Product Name', 'text', 'sm:col-span-2'], ['brand', 'Brand', 'text', ''], ['price', 'Price (Ksh)', 'number', ''], ['originalPrice', 'Original Price', 'number', ''], ['discount', 'Discount %', 'number', ''], ['stock', 'Stock Qty', 'number', '']].map(([k, l, t, cls]) => (
                <div key={k} className={cls}>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">{l}</label>
                  <input type={t} value={form[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))} required={['name', 'brand', 'price', 'stock'].includes(k)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange transition-colors" />
                </div>
              ))}
              <div>
                <label className="block text-sm font-semibold text-gray-600 mb-1">Category</label>
                <select value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange bg-white">
                  {cats.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-gray-600 mb-1">Description</label>
                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={3}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-orange transition-colors resize-none" />
              </div>
              <div className="sm:col-span-2 flex gap-6">
                {[['isExpress', '⚡ Express Delivery'], ['isFeatured', '⭐ Featured'], ['isFlashSale', '🔥 Flash Sale']].map(([k, l]) => (
                  <label key={k} className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={form[k]} onChange={e => setForm(p => ({ ...p, [k]: e.target.checked }))} className="accent-orange" />
                    {l}
                  </label>
                ))}
              </div>
              <div className="sm:col-span-2 flex gap-3">
                <button type="submit" className="bg-orange hover:bg-orange-dark text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-colors">{editId ? 'Update' : 'Create'} Product</button>
                <button type="button" onClick={() => setShowForm(false)} className="border border-gray-200 text-gray-600 font-semibold px-6 py-2.5 rounded-xl text-sm hover:border-gray-300 transition-colors">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Products Table */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 text-gray-500 text-xs font-semibold uppercase">
              <th className="px-5 py-3 text-left">Product</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-right">Price</th>
              <th className="px-4 py-3 text-center">Stock</th>
              <th className="px-4 py-3 text-center">Flags</th>
              <th className="px-4 py-3 text-center">Actions</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? Array(5).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={6} className="px-5 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>
              )) : products.map(p => (
                <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3">
                    <p className="font-semibold text-gray-900 truncate max-w-[200px]">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.brand}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-500 capitalize">{p.category?.name}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatPrice(p.price)}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs font-semibold ${p.stock <= 5 ? 'text-red-500' : 'text-green-600'}`}>{p.stock}</span>
                  </td>
                  <td className="px-4 py-3 text-center text-xs space-x-1">
                    {p.isExpress && <span className="bg-orange-pale text-orange px-1.5 py-0.5 rounded">⚡</span>}
                    {p.isFeatured && <span className="bg-yellow-50 text-yellow-600 px-1.5 py-0.5 rounded">⭐</span>}
                    {p.isFlashSale && <span className="bg-red-50 text-red-500 px-1.5 py-0.5 rounded">🔥</span>}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button onClick={() => openEdit(p)} className="text-gray-400 hover:text-orange transition-colors"><Edit2 size={15} /></button>
                      <button onClick={() => handleDelete(p._id)} className="text-gray-400 hover:text-red-500 transition-colors"><Trash2 size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Admin Orders ─────────────────────────────────────────────
function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getAll({ limit: 50 }).then(({ data }) => setOrders(data.orders)).finally(() => setLoading(false));
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await orderAPI.updateStatus(id, { status });
      setOrders(o => o.map(x => x._id === id ? { ...x, status } : x));
      toast.success(`Order marked as ${status}`);
    } catch (e) { toast.error('Failed to update status'); }
  };

  return (
    <div>
      <h2 className="font-display font-bold text-xl mb-5">All Orders</h2>
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 text-gray-500 text-xs font-semibold uppercase">
              <th className="px-5 py-3 text-left">Order</th>
              <th className="px-4 py-3 text-left">Customer</th>
              <th className="px-4 py-3 text-right">Total</th>
              <th className="px-4 py-3 text-center">Payment</th>
              <th className="px-4 py-3 text-center">Status</th>
              <th className="px-4 py-3 text-center">Update</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? Array(5).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={6} className="px-5 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>
              )) : orders.map(o => (
                <tr key={o._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3">
                    <p className="font-semibold text-gray-900">#{o.orderNumber}</p>
                    <p className="text-xs text-gray-400">{formatDate(o.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600">{o.user?.name || '—'}</td>
                  <td className="px-4 py-3 text-right font-semibold">{formatPrice(o.total)}</td>
                  <td className="px-4 py-3 text-center uppercase text-xs font-medium text-gray-500">{o.paymentMethod}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${statusColor(o.status)}`}>{o.status}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <select value={o.status} onChange={e => updateStatus(o._id, e.target.value)}
                      className="border border-gray-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:border-orange bg-white capitalize">
                      {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Admin Users ──────────────────────────────────────────────
function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userAPI.getAll().then(({ data }) => setUsers(data.users)).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 className="font-display font-bold text-xl mb-5">Users <span className="text-gray-400 text-base font-sans font-normal">({users.length})</span></h2>
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="bg-gray-50 text-gray-500 text-xs font-semibold uppercase">
              <th className="px-5 py-3 text-left">Name</th>
              <th className="px-4 py-3 text-left">Email</th>
              <th className="px-4 py-3 text-center">Role</th>
              <th className="px-4 py-3 text-center">Verified</th>
              <th className="px-4 py-3 text-left">Joined</th>
            </tr></thead>
            <tbody className="divide-y divide-gray-50">
              {loading ? Array(5).fill(0).map((_, i) => (
                <tr key={i}><td colSpan={5} className="px-5 py-4"><div className="h-4 bg-gray-100 rounded animate-pulse" /></td></tr>
              )) : users.map(u => (
                <tr key={u._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-orange rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0">
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <span className="font-semibold text-gray-900">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{u.email}</td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${u.role === 'admin' ? 'bg-orange-pale text-orange' : 'bg-gray-100 text-gray-600'}`}>{u.role}</span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {u.isVerified ? <Check size={16} className="text-green-500 mx-auto" /> : <span className="text-xs text-gray-400">—</span>}
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">{formatDate(u.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Main Admin Page ──────────────────────────────────────────
export default function AdminPage() {
  const location = useLocation();
  const active = '/' + location.pathname.split('/').slice(1, 3).join('/');

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex gap-6">
        <div className="hidden lg:block">
          <AdminSidebar active={active} />
        </div>
        <div className="flex-1 min-w-0">
          <Routes>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="users" element={<AdminUsers />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}
