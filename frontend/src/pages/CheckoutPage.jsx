import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderAPI } from '../utils/api';
import { formatPrice } from '../utils/helpers';
import toast from 'react-hot-toast';

const STEPS = ['Address', 'Payment', 'Review', 'Confirm'];
const PAYMENT_METHODS = [
  { id: 'mpesa', label: 'M-Pesa', icon: '📱', desc: 'Pay via M-Pesa Paybill' },
  { id: 'card', label: 'Credit/Debit Card', icon: '💳', desc: 'Visa, Mastercard, Amex' },
  { id: 'ebonypay', label: 'EbonyPay Wallet', icon: '💰', desc: 'Pay from your EM wallet' },
  { id: 'cod', label: 'Cash on Delivery', icon: '🏠', desc: 'Pay when order arrives' },
];
const CITIES = ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret', 'Thika', 'Malindi'];

export default function CheckoutPage() {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const { items, subtotal, deliveryFee, total, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [address, setAddress] = useState({
    fullName: user?.name || '', phone: user?.phone || '', email: user?.email || '',
    address: '', city: 'Nairobi', region: 'Nairobi County',
  });
  const [payMethod, setPayMethod] = useState('mpesa');
  const [mpesaPhone, setMpesaPhone] = useState(user?.phone || '');

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const { data } = await orderAPI.create({
        items: items.map(i => ({ product: i._id, quantity: i.quantity })),
        shippingAddress: address,
        paymentMethod: payMethod,
      });
      clearCart();
      navigate(`/order-success/${data.order._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <h1 className="font-display font-bold text-2xl mb-6">Checkout</h1>

      {/* Step Indicator */}
      <div className="flex items-center mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center flex-1 last:flex-none">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all
              ${i < step ? 'bg-green-500 text-white' : i === step ? 'bg-orange text-white' : 'bg-gray-200 text-gray-500'}`}>
              {i < step ? '✓' : i + 1}
            </div>
            <span className={`ml-2 text-sm font-medium hidden sm:block ${i === step ? 'text-orange' : i < step ? 'text-green-600' : 'text-gray-400'}`}>{s}</span>
            {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 mx-3 ${i < step ? 'bg-green-400' : 'bg-gray-200'}`} />}
          </div>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Main Panel */}
        <div className="flex-1 bg-white rounded-2xl border border-gray-100 p-6">
          {/* STEP 0: Address */}
          {step === 0 && (
            <div>
              <h2 className="font-display font-bold text-lg mb-4">Delivery Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[['fullName', 'Full Name'], ['phone', 'Phone Number'], ['email', 'Email Address'], ['address', 'Street Address']].map(([key, label]) => (
                  <div key={key} className={key === 'address' ? 'sm:col-span-2' : ''}>
                    <label className="block text-sm font-semibold text-gray-600 mb-1">{label}</label>
                    <input value={address[key]} onChange={e => setAddress(p => ({ ...p, [key]: e.target.value }))}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange transition-colors" />
                  </div>
                ))}
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">City</label>
                  <select value={address.city} onChange={e => setAddress(p => ({ ...p, city: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange bg-white">
                    {CITIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-600 mb-1">Region</label>
                  <input value={address.region} onChange={e => setAddress(p => ({ ...p, region: e.target.value }))}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange transition-colors" />
                </div>
              </div>
              <button onClick={() => setStep(1)}
                disabled={!address.fullName || !address.phone || !address.address}
                className="mt-6 w-full bg-orange hover:bg-orange-dark disabled:opacity-50 text-white font-bold py-3.5 rounded-xl transition-colors">
                Continue to Payment →
              </button>
            </div>
          )}

          {/* STEP 1: Payment */}
          {step === 1 && (
            <div>
              <h2 className="font-display font-bold text-lg mb-4">Payment Method</h2>
              <div className="space-y-3">
                {PAYMENT_METHODS.map(pm => (
                  <label key={pm.id} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all
                    ${payMethod === pm.id ? 'border-orange bg-orange-pale' : 'border-gray-100 hover:border-gray-200'}`}>
                    <input type="radio" name="payment" value={pm.id} checked={payMethod === pm.id}
                      onChange={() => setPayMethod(pm.id)} className="accent-orange" />
                    <span className="text-2xl">{pm.icon}</span>
                    <div>
                      <p className="font-semibold text-sm">{pm.label}</p>
                      <p className="text-xs text-gray-400">{pm.desc}</p>
                    </div>
                  </label>
                ))}
              </div>
              {payMethod === 'mpesa' && (
                <div className="mt-4">
                  <label className="block text-sm font-semibold text-gray-600 mb-1">M-Pesa Phone Number</label>
                  <input value={mpesaPhone} onChange={e => setMpesaPhone(e.target.value)} placeholder="e.g. 0712345678"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange transition-colors" />
                </div>
              )}
              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(0)} className="flex-1 border border-gray-200 text-gray-600 font-semibold py-3.5 rounded-xl hover:border-gray-300 transition-colors">← Back</button>
                <button onClick={() => setStep(2)} className="flex-1 bg-orange hover:bg-orange-dark text-white font-bold py-3.5 rounded-xl transition-colors">Review Order →</button>
              </div>
            </div>
          )}

          {/* STEP 2: Review */}
          {step === 2 && (
            <div>
              <h2 className="font-display font-bold text-lg mb-4">Review Your Order</h2>
              <div className="space-y-3 mb-5">
                {items.map(i => (
                  <div key={i._id} className="flex items-center gap-3 py-2 border-b border-gray-50 text-sm">
                    <span className="text-2xl">📦</span>
                    <span className="flex-1 text-gray-700">{i.name}</span>
                    <span className="text-gray-500">×{i.quantity}</span>
                    <span className="font-bold">{formatPrice(i.price * i.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="bg-gray-50 rounded-xl p-4 text-sm space-y-1 mb-5">
                <p><strong>Deliver to:</strong> {address.fullName}, {address.address}, {address.city}</p>
                <p><strong>Phone:</strong> {address.phone}</p>
                <p><strong>Payment:</strong> {PAYMENT_METHODS.find(p => p.id === payMethod)?.label}</p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(1)} className="flex-1 border border-gray-200 text-gray-600 font-semibold py-3.5 rounded-xl hover:border-gray-300 transition-colors">← Back</button>
                <button onClick={handlePlaceOrder} disabled={loading}
                  className="flex-1 bg-orange hover:bg-orange-dark disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition-colors">
                  {loading ? 'Placing Order...' : '🎉 Place Order'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="lg:w-72 shrink-0">
          <div className="bg-white rounded-2xl border border-gray-100 p-5 sticky top-24">
            <h3 className="font-display font-bold text-base mb-3">Order Summary</h3>
            <div className="space-y-2 text-sm mb-4">
              {items.map(i => (
                <div key={i._id} className="flex justify-between text-gray-500">
                  <span className="truncate max-w-[150px]">{i.name} ×{i.quantity}</span>
                  <span className="font-medium text-gray-700">{formatPrice(i.price * i.quantity)}</span>
                </div>
              ))}
            </div>
            <hr className="border-gray-100 mb-3" />
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between text-gray-600">
                <span>Delivery</span>
                <span>{deliveryFee === 0 ? <span className="text-green-600 font-semibold">FREE</span> : formatPrice(deliveryFee)}</span>
              </div>
              <hr className="border-gray-100" />
              <div className="flex justify-between font-bold text-base"><span>Total</span><span>{formatPrice(total)}</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
