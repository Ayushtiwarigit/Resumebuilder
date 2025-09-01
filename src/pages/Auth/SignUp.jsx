import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { signupUser } from '../../redux/slices/authSlice';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Input from '../../components/Inputs/Input';

const SignUp = ({ setCurrentPage }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.auth);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [profileImage, setProfileImage] = useState(null);
  const [error, setError] = useState('');

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
    }
  };

  const getAvatarUrl = () => {
    if (profileImage) {
      return URL.createObjectURL(profileImage);
    }
    if (name.trim()) {
      return `https://ui-avatars.com/api/?name=${encodeURIComponent(name.trim())}&background=random`;
    }
    return 'https://ui-avatars.com/api/?name=User&background=random';
  };

  const handleSignUp = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append('fullname', name);
    formData.append('email', email);
    formData.append('password', password);
    if (profileImage) {
      formData.append('profileImage', profileImage);
    }

    try {
      const result = await dispatch(signupUser(formData));

      if (result.type === 'auth/signupUser/fulfilled') {
        toast.success('Signup successful! Please login.');
        setCurrentPage('login');
      } else {
        toast.error(result.payload || 'Signup failed. Try again.');
      }
    } catch (err) {
      toast.error('Signup failed. Try again.');
    }
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 flex flex-col justify-center">
      {/* 🧑 Profile Avatar Upload */}
      <div className="w-20 h-20 mx-auto mb-4 relative">
        <label htmlFor="profileImage" className="cursor-pointer">
          <img
            src={getAvatarUrl()}
            alt="Profile"
            className="w-20 h-20 rounded-full object-cover border-2 border-primary shadow"
          />
          <input
            id="profileImage"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />
        </label>
      </div>

      <h3 className="text-lg font-semibold text-black text-center">Create Account</h3>
      <p className="text-xs text-slate-700 text-center mt-1 mb-6">
        Enter your details to sign up
      </p>

      <form onSubmit={handleSignUp} className="space-y-4">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name"
          type="text"
          label="Name"
        />
        <Input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          type="email"
          label="Email"
        />
        <Input
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Create a password"
          type="password"
          label="Password"
        />

        {error && <p className="text-red-500 text-xs pb-2.5">{error}</p>}

        <button type="submit" className="btn-primary w-full" disabled={loading}>
          {loading ? 'Signing up...' : 'Sign Up'}
        </button>

        <p className="text-sm text-slate-800 mt-3 text-center">
          Already have an account?{' '}
          <button
            type="button"
            className="font-medium text-primary underline cursor-pointer"
            onClick={() => setCurrentPage('login')}
          >
            Login
          </button>
        </p>
      </form>
    </div>
  );
};

export default SignUp;
