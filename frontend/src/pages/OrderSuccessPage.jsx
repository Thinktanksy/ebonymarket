import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderAPI } from '../utils/api';
import { formatPrice, formatDate, statusColor } from '../utils/helpers';
import { CheckCircle } from 'lucide-react';

export default function OrderSuccessPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    orderAPI.getOne(id).then(({ data }) => setOrder(data.order)).catch(() => {});
  }, [id]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 text-center">
      <div className="bg-white rounded-2xl shadow-sm p-10">
        <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
        <h1 className="font-display font-bold text-2xl mb-2">Order Placed Successfully! 🎉</h1>
        {order && (
          <>
            <p className="text-gray-500 mb-1">Order Number: <strong className="text-gray-800">{order.orderNumber}</strong></p>
            <p className="text-gray-500 mb-6">Estimated delivery: <strong className="text-gray-800">{formatDate(order.estimatedDelivery)}</strong></p>
            <div className="bg-gray-50 rounded-xl p-4 text-left mb-6">
              {order.items.map(i => (
                <div key={i._id} className="flex justify-between text-sm py-1.5 border-b border-gray-100 last:border-0">
                  <span>{i.name} ×{i.quantity}</span>
                  <span className="font-semibold">{formatPrice(i.price * i.quantity)}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold text-base mt-3 pt-2 border-t border-gray-200">
                <span>Total</span><span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </>
        )}
        <div className="flex gap-3">
          <Link to="/dashboard/orders" className="flex-1 border border-gray-200 text-gray-700 font-semibold py-3 rounded-xl hover:border-gray-300 transition-colors">View My Orders</Link>
          <Link to="/" className="flex-1 bg-orange hover:bg-orange-dark text-white font-bold py-3 rounded-xl transition-colors">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}
