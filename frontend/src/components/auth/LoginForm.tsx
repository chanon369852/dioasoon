import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../ui/button';
import { Alert, AlertDescription } from '../ui/alert';
import { 
  User,
  Lock, 
  Eye, 
  EyeOff,
  LogIn,
  AlertCircle
} from 'lucide-react';
import { login } from '../../services/api';

interface LoginFormProps {
  onForgotPassword?: () => void;
  onRegister?: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onForgotPassword, onRegister }) => {
  const [formData, setFormData] = useState({ email: '', password: '', tenantId: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(formData.email, formData.password, formData.tenantId);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'เข้าสู่ระบบไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleError = (error: string) => {
    setError(error);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#e5e5ea]">
      <div className="relative w-full max-w-5xl px-4">
        {/* Big soft shadow under the whole card */}
        <div className="pointer-events-none absolute inset-x-10 -bottom-10 h-10 rounded-full bg-black/30 blur-2xl" />

        {/* Main popup card */}
        <div className="relative flex rounded-[32px] overflow-hidden shadow-[0_28px_60px_rgba(0,0,0,0.6)]">
          {/* Left side - dark login area */}
          <div className="w-1/2 bg-gradient-to-b from-[#161616] via-[#111111] to-[#050505] px-14 py-12 flex flex-col justify-center">
            <div className="mb-10">
              <h1 className="text-4xl font-bold text-white mb-2">Sign In</h1>
              <p className="text-sm text-gray-200">
                Login/Sign In screens for a Gym Management
              </p>
            </div>

            {error && (
              <div className="mb-4">
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Username
                </label>
                <input
                  type="text"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 bg-white text-gray-900 border border-transparent rounded-xl shadow-[0_4px_0_rgba(0,0,0,0.35)] focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 placeholder-gray-400"
                  placeholder="Enter your username"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-200 mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-4 py-3 bg-white text-gray-900 border border-transparent rounded-xl shadow-[0_4px_0_rgba(0,0,0,0.35)] focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 placeholder-gray-400"
                    placeholder="Enter your password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/forgot-password')}
                  className="mt-2 text-xs text-[#4C7DFF] hover:underline"
                >
                  Forgot Password ?
                </button>
              </div>

              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 rounded border-gray-500 bg-transparent text-orange-500 focus:ring-orange-500"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-200">
                  Remember me
                </label>
              </div>

              <div className="pt-4 flex justify-center">
                <button
                  type="submit"
                  disabled={loading}
                  className="min-w-[180px] px-10 py-3 bg-[#D85A06] text-white text-lg rounded-[999px] shadow-[0_10px_0_rgba(0,0,0,0.45)] hover:shadow-[0_14px_0_rgba(0,0,0,0.45)] hover:-translate-y-0.5 active:translate-y-0 active:shadow-[0_6px_0_rgba(0,0,0,0.45)] transition-all duration-150 flex items-center justify-center"
                >
                  {loading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                      <span>Signing in...</span>
                    </div>
                  ) : (
                    'Sign In'
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Right side - orange preview area */}
          <div className="w-1/2 bg-[#f97316] flex items-center justify-center px-10">
            <div className="bg-[#050816] rounded-2xl shadow-[0_18px_40px_rgba(0,0,0,0.7)] px-6 py-4 min-w-[260px]">
              <div className="h-40 flex items-center justify-center">
                <span className="text-white/80 text-sm">Dashboard Preview</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
