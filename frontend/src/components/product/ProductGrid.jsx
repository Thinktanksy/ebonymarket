export function ProductSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden animate-pulse">
      <div className="h-44 bg-gray-200" />
      <div className="p-3 space-y-2">
        <div className="h-3 bg-gray-200 rounded w-full" />
        <div className="h-3 bg-gray-200 rounded w-3/4" />
        <div className="h-5 bg-gray-200 rounded w-1/2 mt-1" />
        <div className="h-8 bg-gray-200 rounded mt-2" />
      </div>
    </div>
  );
}

export default function ProductGrid({ products, loading, cols = 5 }) {
  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 sm:grid-cols-3',
    4: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4',
    5: 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5',
  }[cols] || 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-5';

  if (loading) {
    return (
      <div className={`grid ${gridCols} gap-3`}>
        {Array(10).fill(0).map((_, i) => <ProductSkeleton key={i} />)}
      </div>
    );
  }

  return (
    <div className={`grid ${gridCols} gap-3`}>
      {products.map((p) => {
        const ProductCard = require('./ProductCard').default;
        return <ProductCard key={p._id} product={p} />;
      })}
    </div>
  );
}
