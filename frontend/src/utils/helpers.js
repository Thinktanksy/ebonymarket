// Format price in KES
export const formatPrice = (amount) =>
  `Ksh ${Number(amount).toLocaleString('en-KE')}`;

// Format date
export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-KE', {
    day: 'numeric', month: 'short', year: 'numeric',
  });

// Truncate text
export const truncate = (str, n = 60) =>
  str && str.length > n ? str.slice(0, n) + '...' : str;

// Render star rating
export const renderStars = (rating) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5 ? 1 : 0;
  const empty = 5 - full - half;
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
};

// Get status color classes
export const statusColor = (status) => {
  const map = {
    pending:    'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    shipped:    'bg-purple-100 text-purple-800',
    delivered:  'bg-green-100 text-green-800',
    cancelled:  'bg-red-100 text-red-800',
    paid:       'bg-green-100 text-green-800',
    failed:     'bg-red-100 text-red-800',
  };
  return map[status] || 'bg-gray-100 text-gray-800';
};

// Delivery fee calculation
export const calcDeliveryFee = (subtotal) => (subtotal >= 5000 ? 0 : 299);
