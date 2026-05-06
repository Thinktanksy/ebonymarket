import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../api/api';
import { formatPrice } from '../utils/helpers';
import ProductCard from '../components/product/ProductCard';
import { ProductSkeleton } from '../components/product/ProductGrid';

const SLIDES = [
  { tag: '⚡ Flash Sale', title: 'Up to 60% OFF\non Phones', sub: 'Samsung, iPhone, Tecno & more', cta: 'Shop Phones', link: '/products?category=phones', bg: 'from-[#1a1a1a] to-[#2d2d2d]', emoji: '📱' },
  { tag: '🆕 New Arrivals', title: 'Latest Laptops\n& Computers', sub: 'Free delivery on orders over Ksh 5,000', cta: 'Shop Computing', link: '/products?category=computing', bg: 'from-[#1e3a5f] to-[#2563eb]', emoji: '💻' },
  { tag: '🎯 Best Deals', title: 'Fashion Week\nMega Sale', sub: 'Top brands, unbeatable prices', cta: 'Shop Fashion', link: '/products?category=fashion', bg: 'from-[#14532d] to-[#16a34a]', emoji: '👗' },
];

const CATS = [
  { name: 'Phones', icon: '📱', slug: 'phones' },
  { name: 'Electronics', icon: '📺', slug: 'electronics' },
  { name: 'Computing', icon: '💻', slug: 'computing' },
  { name: 'Fashion', icon: '👗', slug: 'fashion' },
  { name: 'Home & Office', icon: '🏠', slug: 'home-office' },
  { name: 'Groceries', icon: '🛒', slug: 'groceries' },
  { name: 'Sports', icon: '⚽', slug: 'sports' },
  { name: 'Beauty', icon: '💄', slug: 'beauty' },
  { name: 'Baby', icon: '👶', slug: 'baby' },
  { name: 'Auto', icon: '🚗', slug: 'automobile' },
];

const BRANDS = [
  { name: 'Samsung', color: '#1428A0' },
  { name: 'Apple', color: '#555' },
  { name: 'Tecno', color: '#E00000' },
  { name: 'Infinix', color: '#0066FF' },
  { name: 'LG', color: '#A50034' },
  { name: 'HP', color: '#003087' },
  { name: 'Dell', color: '#0078D4' },
  { name: 'Lenovo', color: '#E2231A' },
  { name: 'Sony', color: '#00A8E0' },
];

function useCountdown(targetSeconds) {
  const [time, setTime] = useState(targetSeconds);

  useEffect(() => {
    const t = setInterval(() => {
      setTime(prev => (prev > 0 ? prev - 1 : targetSeconds));
    }, 1000);

    return () => clearInterval(t);
  }, [targetSeconds]);

  const h = String(Math.floor(time / 3600)).padStart(2, '0');
  const m = String(Math.floor((time % 3600) / 60)).padStart(2, '0');
  const s = String(time % 60).padStart(2, '0');

  return [h, m, s];
}

export default function HomePage() {
  const [slide, setSlide] = useState(0);
  const [featured, setFeatured] = useState([]);
  const [flashProducts, setFlashProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const [h, m, s] = useCountdown(9900);

  const nextSlide = useCallback(() => {
    setSlide(prev => (prev + 1) % SLIDES.length);
  }, []);

  const prevSlide = () => {
    setSlide(prev => (prev - 1 + SLIDES.length) % SLIDES.length);
  };

  useEffect(() => {
    const t = setInterval(nextSlide, 4500);
    return () => clearInterval(t);
  }, [nextSlide]);

  useEffect(() => {
    const load = async () => {
      try {
        const [featRes, flashRes] = await Promise.all([
          api.get('/products?isFeatured=true&limit=10'),
          api.get('/products?isFlashSale=true&limit=8'),
        ]);

        setFeatured(featRes.data.products);
        setFlashProducts(flashRes.data.products);
      } catch (err) {
        console.log('Home load error:', err.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 pb-12">

      {/* HERO */}
      <div className="flex gap-3 mt-4">
        <div className="relative flex-1 rounded-xl overflow-hidden h-64 md:h-72 cursor-pointer">
          <div
            className="flex h-full transition-transform duration-500 ease-in-out"
            style={{
              transform: `translateX(-${slide * 100}%)`,
              width: `${SLIDES.length * 100}%`
            }}
          >
            {SLIDES.map((sl, i) => (
              <div
                key={i}
                className={`relative bg-gradient-to-r ${sl.bg} flex items-center justify-between px-10 py-8`}
                style={{ width: `${100 / SLIDES.length}%`, flexShrink: 0 }}
              >
                <div>
                  <span className="bg-orange text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase">
                    {sl.tag}
                  </span>

                  <h2 className="text-white text-3xl font-bold mt-3 whitespace-pre-line">
                    {sl.title}
                  </h2>

                  <p className="text-white/70 text-sm mt-1 mb-4">
                    {sl.sub}
                  </p>

                  <button
                    onClick={() => navigate(sl.link)}
                    className="bg-orange text-white px-6 py-2 rounded-lg font-bold"
                  >
                    {sl.cta} →
                  </button>
                </div>

                <span className="text-8xl">{sl.emoji}</span>
              </div>
            ))}
          </div>

          <button onClick={prevSlide} className="absolute left-3 top-1/2 -translate-y-1/2">
            <ChevronLeft />
          </button>

          <button onClick={nextSlide} className="absolute right-3 top-1/2 -translate-y-1/2">
            <ChevronRight />
          </button>
        </div>
      </div>

      {/* FLASH SALE */}
      <div className="mt-5 bg-white rounded-xl p-4">
        <div className="flex items-center gap-3 mb-4">
          <h2 className="text-red-500 font-bold">🔥 Flash Sale</h2>

          <div className="text-sm">
            Ends in: {h}:{m}:{s}
          </div>

          <Link to="/products?isFlashSale=true" className="ml-auto text-orange">
            See All →
          </Link>
        </div>

        <div className="flex gap-3 overflow-x-auto">
          {loading
            ? Array(6).fill(0).map((_, i) => (
                <div key={i} className="w-44">
                  <ProductSkeleton />
                </div>
              ))
            : flashProducts.map(p => (
                <div key={p._id} className="w-44">
                  <ProductCard product={p} />
                </div>
              ))
          }
        </div>
      </div>

    </div>
  );
}