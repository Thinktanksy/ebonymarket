import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../utils/helpers';

export default function CartPage() {
  const { items, removeItem, updateQty, subtotal, deliveryFee, total, itemCount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!user) { navigate('/login?redirect=/checkout'); return; }
    navigate('/checkout');
  };

  if (items.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="text-7xl mb-4">🛒</div>
      <h2 className="font-display font-bold text-2xl mb-2">Your cart is empty</h2>
      <p className="text-gray-500 mb-6">Add items to your cart to get started</p>
      <Link to="/products" className="bg-orange text-white font-bold px-8 py-3 rounded-xl hover:bg-orange-dark transition-colors inline-block">Start Shopping</Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="font-display font-bold text-2xl mb-6">My Cart <span className="text-orange">({itemCount} items)</span></h1>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Items */}
        <div className="flex-1 space-y-3">
          {items.map(item => (
            <div key={item._id} className="bg-white rounded-xl border border-gray-100 p-4 flex gap-4 items-start">
              <Link to={`/products/${item._id}`}>
                <div className="w-20 h-20 bg-gray-50 rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                  {item.images?.[0] ? <img src={item.images[0]} alt={item.name} className="h-full w-full object-contain p-1" /> : <span className="text-3xl">📦</span>}
                </div>
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/products/${item._id}`} className="font-semibold text-sm hover:text-orange transition-colors line-clamp-2">{item.name}</Link>
                <p className="text-xs text-gray-400 mt-0.5">Seller: {item.seller}</p>
                <div className="flex items-center gap-4 mt-2 flex-wrap">
                  <span className="font-bold text-base">{formatPrice(item.price)}</span>
                  {/* Qty Controls */}
                  <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden text-sm">
                    <button onClick={() => updateQty(item._id, item.quantity - 1)} className="px-3 py-1.5 hover:bg-gray-50">−</button>
                    <span className="px-3 py-1.5 border-x border-gray-200 font-semibold">{item.quantity}</span>
                    <button onClick={() => updateQty(item._id, item.quantity + 1)} className="px-3 py-1.5 hover:bg-gray-50">+</button>
                  </div>
                  <span className="text-orange font-bold">{formatPrice(item.price * item.quantity)}</span>
                </div>
              </div>
              <button onClick={() => removeItem(item._id)} className="text-gray-300 hover:text-red-400 transition-colors p-1">
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:w-80 shrink-0">
          <div className="bg-white rounded-xl border border-gray-100 p-5 sticky top-24">
            <h3 className="font-display font-bold text-lg mb-4">Order Summary</h3>
            <div className="space-y-2.5 text-sm mb-4">
              <div className="flex justify-between text-gray-600"><span>Subtotal ({itemCount} items)</span><span>{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery Fee</span>
                <span>{deliveryFee === 0 ? <span className="text-green-600 font-semibold">FREE</span> : formatPrice(deliveryFee)}</span>
              </div>
              {deliveryFee > 0 && <p className="text-xs text-gray-400">Free delivery on orders over Ksh 5,000</p>}
              <hr className="border-gray-100" />
              <div className="flex justify-between font-bold text-base">
                <span>Total</span><span>{formatPrice(total)}</span>
              </div>
            </div>
            <button onClick={handleCheckout} className="w-full bg-orange hover:bg-orange-dark text-white font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2">
              <ShoppingBag size={18} /> Proceed to Checkout
            </button>
            <Link to="/products" className="block text-center text-sm text-orange hover:underline mt-3">← Continue Shopping</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
