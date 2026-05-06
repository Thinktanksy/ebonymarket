import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handle = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirm) { setError('Passwords do not match.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (!agreed) { setError('Please accept the Terms & Conditions.'); return; }
    const res = await register({ name: form.name, email: form.email, phone: form.phone, password: form.password });
    if (res.success) navigate('/');
  };

  const fields = [
    { name: 'name', label: 'Full Name', type: 'text', placeholder: 'Jane Wanjiku' },
    { name: 'email', label: 'Email Address', type: 'email', placeholder: 'jane@example.com' },
    { name: 'phone', label: 'Phone Number', type: 'tel', placeholder: '0712 345 678' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 w-full max-w-md p-8">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-1.5">
            <span className="bg-brand text-orange font-display font-bold text-xl px-2.5 py-1 rounded-lg">E</span>
            <span className="font-display font-bold text-2xl">bony<span className="text-orange">Market</span></span>
          </Link>
          <h2 className="font-display font-bold text-xl mt-4">Create your account</h2>
          <p className="text-gray-500 text-sm mt-1">Join millions of shoppers on EbonyMarket</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl mb-4">{error}</div>
        )}

        <form onSubmit={submit} className="space-y-4">
          {fields.map(f => (
            <div key={f.name}>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">{f.label}</label>
              <input
                name={f.name} type={f.type} required value={form[f.name]} onChange={handle}
                placeholder={f.placeholder}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange transition-colors"
              />
            </div>
          ))}

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
            <div className="relative">
              <input
                name="password" type={showPw ? 'text' : 'password'} required value={form.password} onChange={handle}
                placeholder="Min. 6 characters"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange transition-colors pr-10"
              />
              <button type="button" onClick={() => setShowPw(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Confirm Password</label>
            <input
              name="confirm" type="password" required value={form.confirm} onChange={handle}
              placeholder="Re-enter password"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange transition-colors"
            />
          </div>

          <label className="flex items-start gap-2.5 cursor-pointer">
            <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="mt-0.5 accent-orange" />
            <span className="text-xs text-gray-500">
              I agree to EbonyMarket's{' '}
              <a href="#" className="text-orange hover:underline">Terms of Service</a> and{' '}
              <a href="#" className="text-orange hover:underline">Privacy Policy</a>
            </span>
          </label>

          <button
            type="submit" disabled={loading}
            className="w-full bg-orange hover:bg-orange-dark disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition-colors"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="text-orange font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
