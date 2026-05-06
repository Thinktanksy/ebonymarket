import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect') || '/';

  const handle = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const res = await login(form.email, form.password);
    if (res.success) navigate(redirect);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 w-full max-w-md p-8">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-1.5">
            <span className="bg-brand text-orange font-display font-bold text-xl px-2.5 py-1 rounded-lg">E</span>
            <span className="font-display font-bold text-2xl">bony<span className="text-orange">Market</span></span>
          </Link>
          <h2 className="font-display font-bold text-xl mt-4">Welcome back</h2>
          <p className="text-gray-500 text-sm mt-1">Sign in to your account</p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email Address</label>
            <input
              name="email" type="email" required value={form.email} onChange={handle}
              placeholder="you@example.com"
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
            <div className="relative">
              <input
                name="password" type={showPw ? 'text' : 'password'} required value={form.password} onChange={handle}
                placeholder="Enter your password"
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-orange transition-colors pr-10"
              />
              <button type="button" onClick={() => setShowPw(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <div className="text-right mt-1">
              <a href="#" className="text-xs text-orange hover:underline">Forgot password?</a>
            </div>
          </div>

          <button
            type="submit" disabled={loading}
            className="w-full bg-orange hover:bg-orange-dark disabled:opacity-60 text-white font-bold py-3.5 rounded-xl transition-colors mt-2"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {/* Demo credentials */}
        <div className="mt-4 p-3 bg-orange-pale rounded-xl text-xs text-gray-600 text-center">
          <p className="font-semibold mb-0.5">Demo Credentials</p>
          <p>Admin: admin@ebonymarket.co.ke / Admin@1234</p>
          <p>User: jane@example.com / Password123</p>
        </div>

        <p className="text-center text-sm text-gray-500 mt-5">
          Don't have an account?{' '}
          <Link to="/register" className="text-orange font-semibold hover:underline">Create one</Link>
        </p>
      </div>
    </div>
  );
}
