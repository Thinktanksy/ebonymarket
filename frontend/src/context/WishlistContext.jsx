import { createContext, useContext, useState } from 'react';
import toast from 'react-hot-toast';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [items, setItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('em_wish')) || []; } catch { return []; }
  });

  const toggle = (product) => {
    setItems((prev) => {
      const exists = prev.find((i) => i._id === product._id);
      let next;
      if (exists) {
        next = prev.filter((i) => i._id !== product._id);
        toast.success('Removed from wishlist');
      } else {
        next = [...prev, product];
        toast.success('Added to wishlist ❤️');
      }
      localStorage.setItem('em_wish', JSON.stringify(next));
      return next;
    });
  };

  const isWished = (id) => items.some((i) => i._id === id);

  return (
    <WishlistContext.Provider value={{ items, toggle, isWished, count: items.length }}>
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
