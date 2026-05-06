import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { formatPrice, renderStars } from '../../utils/helpers';

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { toggle, isWished } = useWishlist();
  const wished = isWished(product._id);

  return (
    <div className="bg-white rounded-xl border border-gray-100 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 relative group overflow-hidden">
      {/* Badges */}
      {product.discount > 0 && (
        <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded z-10">
          -{product.discount}%
        </span>
      )}
      {product.isExpress && (
        <span className="absolute top-2 right-2 bg-brand text-orange border border-orange text-[9px] font-bold px-1.5 py-0.5 rounded z-10">
          ⚡ Express
        </span>
      )}

      {/* Wishlist */}
      <button
        onClick={(e) => { e.preventDefault(); toggle(product); }}
        className={`absolute bottom-[90px] right-2 w-8 h-8 rounded-full border flex items-center justify-center z-10 transition-all
          ${wished ? 'bg-red-50 border-red-200 text-red-500' : 'bg-white border-gray-200 text-gray-400 opacity-0 group-hover:opacity-100'}`}
      >
        <Heart size={14} fill={wished ? 'currentColor' : 'none'} />
      </button>

      {/* Image */}
      <Link to={`/products/${product._id}`}>
        <div className="h-44 bg-gray-50 flex items-center justify-center overflow-hidden">
          {product.images?.[0] ? (
            <img src={product.images[0]} alt={product.name} className="h-full w-full object-contain p-4" />
          ) : (
            <span className="text-6xl">📦</span>
          )}
        </div>
      </Link>

      {/* Info */}
      <div className="p-3">
        <Link to={`/products/${product._id}`}>
          <p className="text-[13px] text-gray-800 font-medium line-clamp-2 leading-snug mb-2 hover:text-orange transition-colors">
            {product.name}
          </p>
        </Link>

        <div className="flex items-baseline gap-1.5 mb-1">
          <span className="text-base font-bold text-gray-900">{formatPrice(product.price)}</span>
          {product.originalPrice && (
            <span className="text-xs text-gray-400 line-through">{formatPrice(product.originalPrice)}</span>
          )}
        </div>

        {product.rating > 0 && (
          <div className="flex items-center gap-1 text-xs text-gray-400 mb-3">
            <span className="text-yellow-400 text-xs">{renderStars(product.rating)}</span>
            <span>({product.numReviews})</span>
          </div>
        )}

        <button
          onClick={() => addItem(product)}
          className="w-full bg-brand hover:bg-orange text-white text-xs font-semibold py-2 rounded-lg transition-colors"
        >
          Add to Cart
        </button>
      </div>
    </div>
  );
}
