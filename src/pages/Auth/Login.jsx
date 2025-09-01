import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react'; 
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserFromToken, loginUser } from '../../redux/slices/authSlice';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Input from '../../components/Inputs/Input';

const Login = ({ setCurrentPage }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); 
const handleLogin = async (e) => {
  e.preventDefault();
  try {
    const result = await dispatch(loginUser({ email, password }));

    if (result.type === 'auth/loginUser/fulfilled') {
      await dispatch(fetchUserFromToken());

      toast.success('Login successful!');
      navigate('/dashboard');
    } else {
      toast.error(result.payload || 'Login failed. Try again.');
    }
  } catch (err) {
    toast.error('Login failed. Please try again.');
  }
};



  return (
    <div className="w-full max-w-md mx-auto p-6 flex flex-col justify-center">
      <h3 className="text-lg font-semibold text-black">Welcome Back</h3>
      <p className="text-xs text-slate-700 mt-1 mb-6">
        Please enter your details to log in
      </p>

      <form onSubmit={handleLogin} className="space-y-4">
        <Input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          type="email"
          label="Email"
        />

        {/* Password field with eye icon */}
        <div className="relative">
          <Input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            type={showPassword ? 'text' : 'password'}
            label="Password"
          />
          <button
            type="button"
            className="absolute right-3 top-9 text-gray-500 hover:text-black bg-transparent"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>

        <p className="text-sm text-slate-800 mt-3">
          Don't have an account?{' '}
          <button
            type="button"
            className="font-medium text-primary underline cursor-pointer"
            onClick={() => setCurrentPage('signup')}
          >
            Sign Up
          </button>
        </p>
      </form>
    </div>
  );
};

export default Login;
