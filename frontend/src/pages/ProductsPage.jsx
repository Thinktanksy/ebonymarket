import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal, ChevronDown, X } from 'lucide-react';
import { productAPI } from '../utils/api';
import ProductCard from '../components/product/ProductCard';
import { ProductSkeleton } from '../components/product/ProductGrid';

const SORT_OPTIONS = [
  { label: 'Relevance', value: '-createdAt' },
  { label: 'Price: Low to High', value: 'price' },
  { label: 'Price: High to Low', value: '-price' },
  { label: 'Best Rating', value: '-rating' },
  { label: 'Most Reviewed', value: '-numReviews' },
];

export default function ProductsPage() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Filter state
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('-createdAt');
  const page = Number(params.get('page') || 1);

  const search = params.get('search') || '';
  const category = params.get('category') || '';
  const brand = params.get('brand') || '';
  const isFlashSale = params.get('isFlashSale') || '';

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const query = { sort, page, limit: 20 };
        if (search) query.search = search;
        if (category) query.category = category;
        if (brand) query.brand = brand;
        if (minPrice) query.minPrice = minPrice;
        if (maxPrice) query.maxPrice = maxPrice;
        if (isFlashSale) query.isFlashSale = isFlashSale;

        const { data } = await productAPI.getAll(query);
        setProducts(data.products);
        setTotal(data.total);
        setPages(data.pages);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [params, sort, minPrice, maxPrice]);

  const setPage = (p) => {
    const next = new URLSearchParams(params);
    next.set('page', p);
    setParams(next);
  };

  const clearSearch = () => {
    const next = new URLSearchParams(params);
    next.delete('search');
    setParams(next);
  };

  const title = search ? `Results for "${search}"` : brand ? `Brand: ${brand}` : category ? category.replace(/-/g, ' ') : 'All Products';

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex gap-6">
        {/* ── Sidebar Filters ── */}
        <aside className={`${filtersOpen ? 'fixed inset-0 z-40 bg-white p-6 overflow-y-auto' : 'hidden'} lg:block lg:relative lg:inset-auto lg:bg-transparent lg:p-0 lg:z-auto lg:overflow-visible w-60 shrink-0`}>
          {filtersOpen && <button onClick={() => setFiltersOpen(false)} className="lg:hidden absolute top-4 right-4"><X /></button>}
          <div className="bg-white rounded-xl p-5 border border-gray-100 sticky top-24">
            <h3 className="font-display font-bold text-base mb-4">Filters</h3>

            {/* Price Range */}
            <div className="mb-5">
              <p className="font-semibold text-sm mb-2 text-gray-700">Price (Ksh)</p>
              <div className="flex gap-2">
                <input type="number" placeholder="Min" value={minPrice} onChange={e => setMinPrice(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange" />
                <input type="number" placeholder="Max" value={maxPrice} onChange={e => setMaxPrice(e.target.value)}
                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange" />
              </div>
            </div>

            {/* Rating */}
            <div className="mb-5">
              <p className="font-semibold text-sm mb-2 text-gray-700">Minimum Rating</p>
              {[4, 3, 2].map(r => (
                <label key={r} className="flex items-center gap-2 mb-2 cursor-pointer">
                  <input type="radio" name="rating" onChange={() => {
                    const next = new URLSearchParams(params);
                    next.set('rating', r);
                    setParams(next);
                  }} className="accent-orange" />
                  <span className="text-yellow-400 text-sm">{'★'.repeat(r)}{'☆'.repeat(5 - r)}</span>
                  <span className="text-xs text-gray-500">& above</span>
                </label>
              ))}
            </div>

            {/* Express */}
            <div className="mb-5">
              <p className="font-semibold text-sm mb-2 text-gray-700">Delivery</p>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" onChange={e => {
                  const next = new URLSearchParams(params);
                  e.target.checked ? next.set('isExpress', true) : next.delete('isExpress');
                  setParams(next);
                }} className="accent-orange" />
                <span className="text-sm text-gray-700">⚡ EM Express</span>
              </label>
            </div>

            <button onClick={() => { setMinPrice(''); setMaxPrice(''); setParams({}); }}
              className="w-full text-center text-sm text-orange hover:underline">Clear All Filters</button>
          </div>
        </aside>

        {/* ── Main Content ── */}
        <div className="flex-1 min-w-0">
          {/* Header */}
          <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
            <div>
              <h1 className="font-display font-bold text-xl capitalize">{title}</h1>
              {!loading && <p className="text-sm text-gray-500">{total} products found</p>}
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setFiltersOpen(true)} className="lg:hidden flex items-center gap-1.5 border border-gray-200 px-3 py-2 rounded-lg text-sm font-medium hover:border-orange transition-colors">
                <SlidersHorizontal size={15} /> Filters
              </button>
              <select value={sort} onChange={e => setSort(e.target.value)}
                className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange bg-white">
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
          </div>

          {/* Active search tag */}
          {search && (
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-orange-light text-orange text-sm px-3 py-1 rounded-full flex items-center gap-1.5 font-medium">
                🔍 {search}
                <button onClick={clearSearch}><X size={13} /></button>
              </span>
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {Array(12).fill(0).map((_, i) => <ProductSkeleton key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <p className="text-5xl mb-4">🔍</p>
              <p className="font-bold text-lg text-gray-600">No products found</p>
              <p className="text-sm mt-1">Try adjusting your filters or search term</p>
              <Link to="/products" className="mt-4 inline-block bg-orange text-white px-6 py-2.5 rounded-lg font-semibold text-sm hover:bg-orange-dark transition-colors">Browse All Products</Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {products.map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
                <button key={p} onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-semibold transition-colors
                    ${p === page ? 'bg-orange text-white' : 'bg-white border border-gray-200 hover:border-orange text-gray-700'}`}>
                  {p}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
