import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-brand text-white/70 mt-16">
      <div className="max-w-7xl mx-auto px-4 pt-12 pb-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div>
            <h4 className="font-display font-bold text-white mb-4">Need Help?</h4>
            {['Help Center', 'Contact Us', 'Track My Order', 'Return Policy', 'Report a Product'].map(l => (
              <a key={l} href="#" className="block text-sm mb-2.5 hover:text-orange transition-colors">{l}</a>
            ))}
          </div>
          <div>
            <h4 className="font-display font-bold text-white mb-4">About EbonyMarket</h4>
            {['About Us', 'EM Express', 'Careers', 'Press & News', 'Seller Center'].map(l => (
              <a key={l} href="#" className="block text-sm mb-2.5 hover:text-orange transition-colors">{l}</a>
            ))}
          </div>
          <div>
            <h4 className="font-display font-bold text-white mb-4">Payment</h4>
            {['M-Pesa', 'Visa & Mastercard', 'EbonyPay Wallet', 'Cash on Delivery', 'Bank Transfer'].map(l => (
              <a key={l} href="#" className="block text-sm mb-2.5 hover:text-orange transition-colors">{l}</a>
            ))}
          </div>
          <div>
            <h4 className="font-display font-bold text-white mb-4">Delivery Cities</h4>
            {['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Eldoret'].map(l => (
              <a key={l} href="#" className="block text-sm mb-2.5 hover:text-orange transition-colors">{l}</a>
            ))}
          </div>
        </div>
        <div className="border-t border-white/10 pt-6 flex flex-wrap justify-between items-center gap-4">
          <div className="font-display font-bold text-xl text-white">Ebony<span className="text-orange">Market</span></div>
          <p className="text-xs text-white/40">© {new Date().getFullYear()} EbonyMarket Kenya. All rights reserved.</p>
          <div className="flex gap-2">
            {['M-PESA', 'VISA', 'MC', 'COD'].map(p => (
              <span key={p} className="bg-white/10 text-white text-[11px] font-bold px-2.5 py-1 rounded">{p}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
