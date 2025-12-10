"use client"

import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { Plane, MapPin, Camera, Award, X } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

export default function AgileVoyagerAuth() {
  const router = useRouter();
  const [isSignIn, setIsSignIn] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    username: '',
    dob: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [registeredEmails, setRegisteredEmails] = useState<string[]>([]);
  
  const backgroundImage = '/images/back.png';

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // DEMO MODE
      if (isSignIn) {
        if (
          (formData.username === 'demo' || formData.email === 'demo@example.com') &&
          formData.password === '123'
        ) {
          localStorage.setItem('userId', 'demo_user');
          localStorage.setItem('userName', 'Demo User');
          localStorage.setItem('userEmail', 'demo@example.com');
          alert('✅ Demo sign-in successful!');
          router.push('/home');
          setLoading(false);
          return;
        }
      }

      // SIGN IN
      if (isSignIn) {
        const signInPayload = {
          email: formData.username.includes('@') ? formData.username : formData.email || formData.username,
          password: formData.password
        };

        const response = await fetch(`${API_BASE}/api/auth/signin`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(signInPayload),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.detail || data.message || 'Sign in failed. Please check your credentials.');
          setLoading(false);
          return;
        }

        // Store user data in localStorage
        if (data.user) {
          localStorage.setItem('userId', data.user.id || data.user.email);
          localStorage.setItem('userName', data.user.name || 'User');
          localStorage.setItem('userEmail', data.user.email);
        }
        
        if (data.token) {
          localStorage.setItem('authToken', data.token);
        }

        alert('✅ Sign in successful!');
        router.push('/home');
        setLoading(false);
        return;
      }

      // SIGN UP
      if (!isSignIn) {
        if (!formData.name || !formData.email || !formData.password) {
          setError('Please fill in all required fields');
          setLoading(false);
          return;
        }

        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match');
          setLoading(false);
          return;
        }

        if (formData.password.length < 6) {
          setError('Password must be at least 6 characters');
          setLoading(false);
          return;
        }

        const payload = {
          name: formData.name,
          email: formData.email,
          dob: formData.dob,
          password: formData.password
        };

        const response = await fetch(`${API_BASE}/register-user`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.detail || data.message || 'Signup failed. Email may already exist.');
          setLoading(false);
          return;
        }

        // Store user data after signup
        if (data.user) {
          localStorage.setItem('userId', data.user.id || data.user.email);
          localStorage.setItem('userName', data.user.name || formData.name);
          localStorage.setItem('userEmail', data.user.email || formData.email);
        }

        alert('✅ Account created successfully!');
        router.push('/home');
        setLoading(false);
      }
    } catch (err) {
      console.error('Auth error:', err);
      setError('Database not connected. Please check your DATABASE_URL and restart the server.');
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      // Fetch all registered emails from backend
  const response = await fetch(`${API_BASE}/users`);
      
      if (response.ok) {
        const data = await response.json();
        const emails = data.users.map((user: any) => user.email);
        setRegisteredEmails(emails);
        setShowGoogleModal(true);
      } else {
        setError('Unable to fetch registered users. Please try again.');
      }
    } catch (err) {
      console.error('Error fetching users:', err);
      setError('Database not connected. Please check your connection.');
    } finally {
      setLoading(false);
    }
  };

  const selectGoogleEmail = (email: string) => {
    // Store selected email and redirect
    localStorage.setItem('userEmail', email);
    localStorage.setItem('userId', email);
    localStorage.setItem('userName', email.split('@')[0]);
    setShowGoogleModal(false);
    alert(`✅ Signed in as: ${email}`);
    router.push('/home');
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${backgroundImage})`,
          filter: 'brightness(0.7)'
        }}
      />
      
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <img 
              src="/images/logos.png" 
              alt="Agile Voyager Logo" 
              className="w-10 h-10 rounded-full shadow-md"
            />
            <h1 className="text-4xl font-bold text-blue-600">Agile Voyager</h1>
          </div>
          <p className="text-gray-300 text-lg">Your Smart Travel Planning Companion</p>
        </div>

        <div className="flex items-center gap-8 mb-8">
          <div className="flex items-center gap-2 text-white">
            <MapPin className="w-5 h-5" />
            <span>Smart Planner</span>
          </div>
          <div className="flex items-center gap-2 text-white">
            <Camera className="w-5 h-5" />
            <span>Expense Tracker</span>
          </div>
          <div className="flex items-center gap-2 text-white">
            <Award className="w-5 h-5" />
            <span>Rewards</span>
          </div>
        </div>

        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl w-full max-w-md p-8">
          <h2 className="text-3xl font-bold text-gray-800 text-center mb-2">Welcome</h2>
          <p className="text-gray-600 text-center mb-6">
            {isSignIn ? 'Sign in to your account' : 'Create your account'}
          </p>

          <div className="flex gap-4 mb-6">
            <button
              onClick={() => {
                setIsSignIn(true);
                setError('');
              }}
              className={`flex-1 py-3 rounded-xl font-semibold transition-all ${
                isSignIn
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setIsSignIn(false);
                setError('');
              }}
              className={`flex-1 py-3 rounded-xl font-semibold transition-all ${
                !isSignIn
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-md'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Sign Up
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isSignIn && (
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required={!isSignIn}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your full name"
                />
              </div>
            )}

            <div>
              <label className="block text-gray-700 font-medium mb-2">
                {isSignIn ? 'Email or Username' : 'Email'} <span className="text-red-500">*</span>
              </label>
              <input
                type={isSignIn ? 'text' : 'email'}
                name={isSignIn ? 'username' : 'email'}
                value={isSignIn ? formData.username : formData.email}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder={isSignIn ? 'Enter email or username' : 'Enter your email'}
              />
            </div>

            {!isSignIn && (
              <div>
                <label className="block text-gray-700 font-medium mb-2">Date of Birth</label>
                <input
                  type="date"
                  name="dob"
                  value={formData.dob}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            <div>
              <label className="block text-gray-700 font-medium mb-2">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter your password"
              />
            </div>

            {!isSignIn && (
              <div>
                <label className="block text-gray-700 font-medium mb-2">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  required={!isSignIn}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Confirm your password"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-4 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Processing...' : isSignIn ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          {isSignIn && (
            <div className="mt-4 text-center">
              <a href="#" className="text-sm text-blue-600 hover:underline">
                Forgot password?
              </a>
            </div>
          )}

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">or continue with</span>
              </div>
            </div>

            <button
              onClick={handleGoogleSignIn}
              type="button"
              disabled={loading}
              className="mt-4 w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-200 text-gray-700 font-semibold py-3 rounded-lg hover:bg-gray-50 transition-all disabled:opacity-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Sign in with Google
            </button>
          </div>

          <p className="mt-6 text-xs text-center text-gray-500">
            By {isSignIn ? 'signing in' : 'signing up'}, you agree to our{' '}
            <a href="#" className="text-blue-600 hover:underline">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="text-blue-600 hover:underline">
              Privacy Policy
            </a>
          </p>

        </div>
      </div>

      {/* Google Sign-In Modal */}
      {showGoogleModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-gray-800">Select Account</h3>
              <button
                onClick={() => setShowGoogleModal(false)}
                className="text-gray-400 hover:text-gray-600 transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <p className="text-sm text-gray-600 mb-4">
              Choose an account to sign in with Google
            </p>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {registeredEmails.length === 0 ? (
                <p className="text-center text-gray-500 py-8">
                  No registered accounts found. Please sign up first.
                </p>
              ) : (
                registeredEmails.map((email, index) => (
                  <button
                    key={index}
                    onClick={() => selectGoogleEmail(email)}
                    className="w-full flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-blue-400 transition"
                  >
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-semibold">
                      {email.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-medium text-gray-800">{email}</p>
                      <p className="text-xs text-gray-500">Personal Account</p>
                    </div>
                  </button>
                ))
              )}
            </div>

            <button
              onClick={() => setShowGoogleModal(false)}
              className="mt-4 w-full py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}