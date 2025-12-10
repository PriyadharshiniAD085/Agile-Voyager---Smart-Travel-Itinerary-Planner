"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { MessageCircle, DollarSign, MessageSquare, User, Settings, Award, TrendingUp, Home, Mail, Phone, MapPin as MapPinIcon } from 'lucide-react';
import Image from 'next/image';
import { LogOut } from "lucide-react";


interface UserData {
  name: string;
  email: string;
}

export default function HomePage() {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState('home');
  const [isNavExpanded, setIsNavExpanded] = useState(true);
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const response = await fetch('/api/auth/user');
        if (response.ok) {
          const data = await response.json();
          setUser(data);
        }
      } catch (error) {
        console.error('Failed to fetch user data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  return (
    <div className="flex h-screen bg-gradient-to-br from-emerald-50 to-teal-100 relative overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 bg-cover bg-center opacity-10"
        style={{
          backgroundImage: 'url(https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1920)',
        }}
      ></div>

      {/* Sidebar */}
      <div 
        className={`bg-white shadow-lg flex flex-col transition-all duration-300 relative z-10 ${
          isNavExpanded ? 'w-72' : 'w-20'
        }`}
        onMouseEnter={() => setIsNavExpanded(true)}
        onMouseLeave={() => setIsNavExpanded(false)}
      >
        {/* Logo Section */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center shadow-lg flex-shrink-0">
              <Image 
                src="/images/logos.png" 
                alt="Agile Voyager" 
                width={40} 
                height={40}
                className="rounded-full"
              />
            </div>
            {isNavExpanded && (
              <div className="overflow-hidden">
                <h1 className="text-xl font-bold text-emerald-600 whitespace-nowrap">Agile Voyager</h1>
                <p className="text-xs text-gray-500 whitespace-nowrap">Smart Travel Planner</p>
              </div>
            )}
          </div>
        </div>

        {/* User Profile */}
        {isNavExpanded && !loading && user && (
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold text-lg">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-800">{user.name}</h3>
                <p className="text-sm text-gray-500">{user.email}</p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <button
            onClick={() => {
              setActiveSection('home');
              router.push('/home');
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-all ${
              activeSection === 'home'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
            title="Home"
          >
            <Home className="w-5 h-5 flex-shrink-0" />
            {isNavExpanded && <span className="font-medium">Home</span>}
          </button>

          <button
            onClick={() => {
              setActiveSection('chat-planner');
              router.push('/trip');
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-all ${
              activeSection === 'chat-planner'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
            title="Chat Planner"
          >
            <MessageCircle className="w-5 h-5 flex-shrink-0" />
            {isNavExpanded && <span className="font-medium">Chat Planner</span>}
          </button>

          <button
            onClick={() => {
              setActiveSection('expense-tracker');
              router.push('/expenses');
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-all ${
              activeSection === 'expense-tracker'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
            title="Expense Tracker"
          >
            <DollarSign className="w-5 h-5 flex-shrink-0" />
            {isNavExpanded && <span className="font-medium">Expense Tracker</span>}
          </button>

          <button
            onClick={() => {
              setActiveSection('feedback-wall');
              router.push('/feedback');
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-all ${
              activeSection === 'feedback-wall'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
            title="Feedback Wall"
          >
            <MessageSquare className="w-5 h-5 flex-shrink-0" />
            {isNavExpanded && <span className="font-medium">Feedback Wall</span>}
          </button>

          <button
            onClick={() => {
              setActiveSection('profile');
              router.push('/profile');
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl mb-2 transition-all ${
              activeSection === 'profile'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
            title="Profile & Roadmap"
          >
            <User className="w-5 h-5 flex-shrink-0" />
            {isNavExpanded && <span className="font-medium">Profile & Roadmap</span>}
          </button>

          <button
            onClick={() => {
              setActiveSection('logout');
              router.push('/login');   // Redirect directly to login page
            }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              activeSection === 'logout'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg'
                : 'text-gray-600 hover:bg-gray-50'
            }`}
            title="logout"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {isNavExpanded && <span className="font-medium">Logout</span>}
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto relative z-10">
        <div className="min-h-screen flex flex-col">
          {/* Hero Section */}
          <div className="flex-1 flex flex-col items-center justify-center p-8">
            {/* Logo and Title - Centered */}
            <div className="text-center mb-12">
              <div className="flex justify-center mb-6">
                <div className="w-32 h-32 bg-gradient-to-br from-emerald-500 via-teal-500 to-teal-600 rounded-full flex items-center justify-center shadow-2xl">
                  <Image 
                    src="/images/logos.png" 
                    alt="Agile Voyager Logo" 
                    width={120} 
                    height={120}
                    className="rounded-full"
                  />
                </div>
              </div>
              <h1 className="text-6xl font-bold text-emerald-700 mb-6">
                Agile Voyager
              </h1>
              <p className="text-2xl text-gray-700 max-w-3xl mx-auto mb-8 leading-relaxed">
                Navigate your journeys smarter — Plan, Track, and Share every adventure in one unified space.
              </p>
            </div>

            {/* Description Cards */}
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center mb-4">
                  <MessageCircle className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">AI Chat Planner</h3>
                <p className="text-gray-600">
                  Let our intelligent AI assistant create personalized itineraries tailored to your preferences, budget, and travel style. Get instant recommendations for attractions, restaurants, and activities.
                </p>
              </div>

              <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all">
                <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-xl flex items-center justify-center mb-4">
                  <DollarSign className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">Expense Tracker</h3>
                <p className="text-gray-600">
                  Keep your travel budget on track with real-time expense monitoring. Categorize spending, set alerts, and get detailed financial insights for your entire journey.
                </p>
              </div>

              <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-green-600 rounded-xl flex items-center justify-center mb-4">
                  <MessageSquare className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-3">Feedback Wall</h3>
                <p className="text-gray-600">
                  Connect with a global community of travelers. Share your experiences, read authentic reviews, and discover hidden gems recommended by fellow explorers.
                </p>
              </div>
            </div>

            {/* CTA Section - Two Cards Side by Side */}
            <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
              {/* Plan Your Trip Now Card */}
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl text-center">
                <h2 className="text-3xl font-bold text-gray-800 mb-4">Ready to start your adventure?</h2>
                <p className="text-gray-600 mb-6">
                  Join thousands of travelers who plan smarter and travel better with Agile Voyager.
                </p>
                <button 
                  onClick={() => router.push('/trip')}
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all text-lg font-semibold"
                >
                  Plan Your Trip Now
                </button>
              </div>

              {/* Get Suggestions Card */}
              <div className="bg-white/90 backdrop-blur-sm rounded-2xl p-8 shadow-xl text-center">
                <h2 className="text-3xl font-bold text-gray-800 mb-4">Need destination ideas?</h2>
                <p className="text-gray-600 mb-6">
                  Discover perfect destinations based on your location and mood. Get personalized recommendations!
                </p>
                <button 
                  onClick={() => router.push('/suggestions')}
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all text-lg font-semibold"
                >
                  Get Suggestions
                </button>
              </div>
            </div>
          </div>

          {/* Footer - Contact Info */}
          <footer className="bg-gray-900 text-white py-12 px-8">
            <div className="max-w-6xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                {/* About */}
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center">
                      <Image 
                        src="/images/logos.png" 
                        alt="Agile Voyager" 
                        width={32} 
                        height={32}
                        className="rounded-full"
                      />
                    </div>
                    <h3 className="text-xl font-bold">Agile Voyager</h3>
                  </div>
                  <p className="text-gray-400">
                    Your smart travel planning companion. Plan, Track, and Share every adventure in one unified space.
                  </p>
                </div>

                {/* Quick Links */}
                <div>
                  <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
                  <ul className="space-y-2">
                    <li>
                      <button onClick={() => router.push('/trip')} className="text-gray-400 hover:text-emerald-400 transition">
                        Chat Planner
                      </button>
                    </li>
                    <li>
                      <button onClick={() => router.push('/expenses')} className="text-gray-400 hover:text-emerald-400 transition">
                        Expense Tracker
                      </button>
                    </li>
                    <li>
                      <button onClick={() => router.push('/feedback')} className="text-gray-400 hover:text-emerald-400 transition">
                        Feedback Wall
                      </button>
                    </li>
                    <li>
                      <button onClick={() => router.push('/profile')} className="text-gray-400 hover:text-emerald-400 transition">
                        Profile
                      </button>
                    </li>
                  </ul>
                </div>

                {/* Contact Info */}
                <div>
                  <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
                  <ul className="space-y-3">
                    <li className="flex items-center gap-3 text-gray-400">
                      <Mail className="w-5 h-5 text-emerald-400" />
                      <a href="mailto:support@agilevoyager.com" className="hover:text-emerald-400 transition">
                        support@agilevoyager.com
                      </a>
                    </li>
                    <li className="flex items-center gap-3 text-gray-400">
                      <Phone className="w-5 h-5 text-emerald-400" />
                      <a href="tel:+911234567890" className="hover:text-emerald-400 transition">
                        +91 123 456 7890
                      </a>
                    </li>
                    <li className="flex items-center gap-3 text-gray-400">
                      <MapPinIcon className="w-5 h-5 text-emerald-400" />
                      <span>Karur, Tamil Nadu, India</span>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Copyright */}
              <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
                <p>&copy; 2025 Agile Voyager. All rights reserved.</p>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}