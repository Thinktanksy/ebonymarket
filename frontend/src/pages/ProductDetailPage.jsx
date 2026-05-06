import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, ShoppingCart, Zap, RotateCcw, MapPin, Star } from 'lucide-react';
import { productAPI } from '../utils/api';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { formatPrice, renderStars, formatDate } from '../utils/helpers';
import ProductCard from '../components/product/ProductCard';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('overview');
  const { addItem } = useCart();
  const { toggle, isWished } = useWishlist();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await productAPI.getOne(id);
        setProduct(data.product);
        if (data.product.category?._id) {
          const rel = await productAPI.getAll({ category: data.product.category._id, limit: 5 });
          setRelated(rel.data.products.filter(p => p._id !== id));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-8 animate-pulse">
      <div className="flex gap-8">
        <div className="w-80 h-80 bg-gray-200 rounded-xl" />
        <div className="flex-1 space-y-4">
          <div className="h-6 bg-gray-200 rounded w-3/4" />
          <div className="h-4 bg-gray-200 rounded w-1/2" />
          <div className="h-8 bg-gray-200 rounded w-1/3" />
        </div>
      </div>
    </div>
  );

  if (!product) return (
    <div className="text-center py-20">
      <p className="text-5xl mb-4">😕</p>
      <p className="font-bold text-lg">Product not found</p>
      <Link to="/products" className="mt-4 inline-block text-orange hover:underline">Browse Products</Link>
    </div>
  );

  const wished = isWished(product._id);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="text-sm text-gray-400 mb-4 flex items-center gap-1">
        <Link to="/" className="hover:text-orange">Home</Link> /
        <Link to="/products" className="hover:text-orange">Products</Link> /
        <Link to={`/products?category=${product.category?.slug}`} className="hover:text-orange capitalize">{product.category?.name}</Link> /
        <span className="text-gray-600 truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Main */}
      <div className="bg-white rounded-2xl p-6 flex flex-col md:flex-row gap-8 shadow-sm">
        {/* Image */}
        <div className="md:w-80 shrink-0">
          <div className="bg-gray-50 rounded-xl h-72 flex items-center justify-center overflow-hidden">
            {product.images?.[0] ? (
              <img src={product.images[0]} alt={product.name} className="h-full w-full object-contain p-6" />
            ) : <span className="text-8xl">📦</span>}
          </div>
        </div>

        {/* Info */}
        <div className="flex-1">
          {product.isExpress && (
            <span className="inline-flex items-center gap-1 bg-brand text-orange border border-orange text-xs font-bold px-2.5 py-1 rounded mb-2">
              <Zap size={12} /> EM Express
            </span>
          )}

          <h1 className="font-display font-bold text-2xl leading-snug mb-3">{product.name}</h1>

          {product.rating > 0 && (
            <div className="flex items-center gap-2 mb-3 text-sm text-gray-500">
              <span className="text-yellow-400">{renderStars(product.rating)}</span>
              <span className="font-semibold text-gray-700">{product.rating}</span>
              <span>({product.numReviews} reviews)</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-baseline gap-3 mb-4">
            <span className="font-display font-bold text-3xl text-gray-900">{formatPrice(product.price)}</span>
            {product.originalPrice && <span className="text-gray-400 line-through text-lg">{formatPrice(product.originalPrice)}</span>}
            {product.discount > 0 && <span className="bg-red-500 text-white text-sm font-bold px-2 py-0.5 rounded">-{product.discount}%</span>}
          </div>

          {/* Meta */}
          <div className="space-y-2 mb-5 text-sm text-gray-500">
            <div className="flex items-center gap-2"><MapPin size={15} className="text-orange" /> Delivers to Nairobi in 2-3 business days</div>
            <div className="flex items-center gap-2"><RotateCcw size={15} className="text-orange" /> 7-day easy return policy</div>
            <div className="flex items-center gap-2">🏪 Sold by <strong className="text-gray-700">{product.seller}</strong></div>
            {product.stock <= 5 && product.stock > 0 && <div className="text-red-500 font-semibold">Only {product.stock} left in stock!</div>}
            {product.stock === 0 && <div className="text-red-600 font-bold">Out of Stock</div>}
          </div>

          {/* Quantity + Buttons */}
          {product.stock > 0 && (
            <>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-sm font-semibold">Qty:</span>
                <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
                  <button onClick={() => setQty(q => Math.max(1, q - 1))} className="px-3 py-2 hover:bg-gray-50 text-lg">−</button>
                  <span className="px-4 py-2 font-semibold text-sm border-x border-gray-200">{qty}</span>
                  <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="px-3 py-2 hover:bg-gray-50 text-lg">+</button>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => addItem(product, qty)} className="flex-1 bg-orange hover:bg-orange-dark text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors">
                  <ShoppingCart size={18} /> Add to Cart
                </button>
                <button onClick={() => { addItem(product, qty); }} className="flex-1 bg-brand hover:bg-brand-light text-white font-bold py-3 rounded-xl transition-colors">
                  Buy Now
                </button>
                <button onClick={() => toggle(product)} className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-all ${wished ? 'bg-red-50 border-red-200 text-red-500' : 'border-gray-200 text-gray-400 hover:border-orange'}`}>
                  <Heart size={20} fill={wished ? 'currentColor' : 'none'} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm mt-4 overflow-hidden">
        <div className="flex border-b border-gray-100">
          {['overview', 'specifications', 'reviews'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-6 py-4 font-semibold text-sm capitalize border-b-2 transition-colors
                ${tab === t ? 'border-orange text-orange' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              {t} {t === 'reviews' ? `(${product.numReviews})` : ''}
            </button>
          ))}
        </div>

        <div className="p-6">
          {tab === 'overview' && (
            <p className="text-gray-700 leading-relaxed text-sm">{product.description}</p>
          )}
          {tab === 'specifications' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {product.specifications ? (
                [...(product.specifications instanceof Map ? product.specifications : Object.entries(product.specifications || {}))].map(([k, v]) => (
                  <div key={k} className="flex gap-3 py-2 border-b border-gray-50 text-sm">
                    <span className="font-semibold text-gray-500 w-32 shrink-0">{k}</span>
                    <span className="text-gray-800">{v}</span>
                  </div>
                ))
              ) : <p className="text-gray-400 text-sm">No specifications available.</p>}
            </div>
          )}
          {tab === 'reviews' && (
            <div>
              {product.reviews?.length === 0 ? (
                <p className="text-gray-400 text-sm">No reviews yet. Be the first to review this product!</p>
              ) : (
                product.reviews?.map(r => (
                  <div key={r._id} className="py-4 border-b border-gray-50">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-semibold text-sm text-gray-800">{r.name}</span>
                      <span className="text-yellow-400 text-xs">{renderStars(r.rating)}</span>
                      {r.verified && <span className="text-green-600 text-xs font-medium">✓ Verified Purchase</span>}
                      <span className="text-xs text-gray-400 ml-auto">{formatDate(r.createdAt)}</span>
                    </div>
                    <p className="text-sm text-gray-600">{r.comment}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-8">
          <h2 className="font-display font-bold text-xl mb-4">Related <span className="text-orange">Products</span></h2>
          <div className="flex gap-3 overflow-x-auto scrollbar-none">
            {related.map(p => <div key={p._id} className="shrink-0 w-48"><ProductCard product={p} /></div>)}
          </div>
        </div>
      )}
    </div>
  );
}
