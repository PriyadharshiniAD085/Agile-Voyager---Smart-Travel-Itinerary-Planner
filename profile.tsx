"use client";

import React, { useState, useEffect } from "react";
import { User, Edit, Home, MapPin, X, Check, Award, Calendar, Trophy, Star, Globe, CheckCircle, Clock, DollarSign, Users, Map } from "lucide-react";
import { useRouter } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

interface UserProfile {
  id?: number;
  name: string;
  email: string;
  dob?: string;
}

interface Trip {
  id: number;
  destination: string;
  year: number;
  days: number;
  type: "Solo" | "Group";
  members?: number;
  status: "confirmed" | "pending" | "completed";
  completed?: boolean;
  budget?: number;
}

const ProfilePage = () => {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile>({
    name: "",
    email: "",
    dob: "",
  });

  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  // Fetch user profile from backend
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const API_BASE_URL = API_BASE;
        const storedEmail = typeof window !== 'undefined' ? localStorage.getItem('userEmail') : null;

        const usersRes = await fetch(`${API_BASE_URL}/users`);
        if (!usersRes.ok) {
          console.error('Failed to fetch users:', usersRes.status, await usersRes.text());
          setLoading(false);
          return;
        }
        const usersJson = await usersRes.json();
        const users = usersJson.users || [];
        let current: any = null;
        if (storedEmail) current = users.find((u: any) => u.email === storedEmail);
        if (!current && users.length > 0) current = users[0];

        if (!current) {
          console.warn('No users found in database');
          setLoading(false);
          return;
        }

        setUser({ id: current.id, name: current.name || '', email: current.email || '', dob: current.dob || '' });

        // Fetch ALL confirmed trips for this user
        try {
          const allTripsRes = await fetch(`${API_BASE_URL}/trips/user/${current.id}/all`);
          if (allTripsRes.ok) {
            const allTripsJson = await allTripsRes.json();
            const tripsData = allTripsJson.trips || [];
            
            const formattedTrips: Trip[] = tripsData.map((t: any) => ({
              id: t.id,
              destination: t.destination,
              year: t.year || new Date().getFullYear(),
              days: t.days || 1,
              type: t.trip_type === 'Group' ? 'Group' : 'Solo',
              members: t.members || undefined,
              status: 'confirmed',
              completed: Boolean(t.completed),
              budget: parseFloat(t.total_budget) || 0
            }));
            
            setTrips(formattedTrips);
          } else {
            setTrips([]);
          }
        } catch (e: any) {
          console.warn('Failed loading trips', e);
          if (e.message) console.error('Trips fetch error:', e.message);
          setTrips([]);
        }

        setLoading(false);
      } catch (e: any) {
        console.warn('Profile load error', e);
        if (e.message) console.error('Profile useEffect error:', e.message);
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("authToken") || localStorage.getItem("token");
      
      if (!token) {
        alert("⚠️ Please log in to update your profile.");
        return;
      }

      const API_BASE_URL = API_BASE;
      
      const response = await fetch(`${API_BASE_URL}/api/user/profile`, {
        method: "PUT",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        mode: "cors",
        credentials: "include",
        body: JSON.stringify(user)
      });

      if (response.ok) {
        setEditing(false);
        alert("✅ Profile updated successfully!");
      } else {
        const errorData = await response.json().catch(() => ({}));
        alert(`❌ Failed to update profile: ${errorData.message || response.statusText}`);
      }
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("❌ Failed to update profile. Please try again.");
    }
  };

  // Enhanced Achievement Logic based on COMPLETED trips only
  const getAchievements = () => {
    const completedTrips = trips.filter(t => t.completed);
    const totalTrips = completedTrips.length;
    const soloTrips = completedTrips.filter((t) => t.type === "Solo").length;
    const groupTrips = completedTrips.filter((t) => t.type === "Group").length;
    const totalDays = completedTrips.reduce((sum, t) => sum + t.days, 0);
    const uniqueYears = new Set(completedTrips.map(t => t.year)).size;

    const achievements = [];

    // Tier-based achievements
    if (totalTrips >= 10) {
      achievements.push({ icon: "🌟", title: "Legendary Explorer", subtitle: "10+ trips completed", color: "from-purple-400 to-pink-500" });
    } else if (totalTrips >= 5) {
      achievements.push({ icon: "🌍", title: "World Traveler", subtitle: "5+ trips completed", color: "from-blue-400 to-indigo-500" });
    } else if (totalTrips >= 3) {
      achievements.push({ icon: "🗺️", title: "Cultural Explorer", subtitle: "3+ trips completed", color: "from-green-400 to-emerald-500" });
    } else if (totalTrips >= 1) {
      achievements.push({ icon: "✈️", title: "First Journey", subtitle: "1 trip completed", color: "from-teal-400 to-cyan-500" });
    }

    if (soloTrips >= 3) {
      achievements.push({ icon: "🎒", title: "Solo Adventurer", subtitle: "3+ solo trips", color: "from-orange-400 to-red-500" });
    } //else if (soloTrips >= 1) {
      //achievements.push({ icon: "💼", title: "Independent Traveler", subtitle: "First solo trip", color: "from-yellow-400 to-orange-400" });
    //}

    if (groupTrips >= 3) {
      achievements.push({ icon: "👥", title: "Group Leader", subtitle: "3+ group trips", color: "from-teal-400 to-cyan-500" });
    } else if (groupTrips >= 1) {
      achievements.push({ icon: "🧭", title: "Team Explorer", subtitle: "First group trip", color: "from-emerald-400 to-teal-400" });
    }

    if (totalDays >= 30) {
      achievements.push({ icon: "⏰", title: "Time Traveler", subtitle: "30+ days traveled", color: "from-indigo-400 to-purple-500" });
    }

    if (uniqueYears >= 3) {
      achievements.push({ icon: "📅", title: "Annual Explorer", subtitle: "3+ years active", color: "from-pink-400 to-rose-500" });
    }

    return achievements;
  };

  const achievements = getAchievements();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white p-6 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-green-200 rounded-full opacity-20 blur-3xl"></div>
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-emerald-300 rounded-full opacity-20 blur-3xl"></div>

      {/* Navigation */}
      <button
        onClick={() => window.location.href = "/home"}
        className="absolute top-6 left-6 bg-white shadow-lg p-3 rounded-full hover:scale-110 transition-transform z-10"
        title="Go to Home"
      >
        <Home className="text-emerald-600 w-6 h-6" />
      </button>

      {/* Profile Section */}
      <div className="max-w-2xl mx-auto bg-white rounded-3xl shadow-2xl p-8 mt-16 relative border-4 border-emerald-200">
        <div className="absolute -top-12 left-1/2 transform -translate-x-1/2">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-emerald-400 to-green-500 flex items-center justify-center shadow-xl border-4 border-white">
            <User className="w-12 h-12 text-white" />
          </div>
        </div>

        <div className="mt-8 text-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            {editing ? "Edit Profile" : user.name}
          </h1>
          {!editing && <p className="text-gray-500">{user.email}</p>}
        </div>

        {editing ? (
          <div className="space-y-4">
            {["name", "email", "dob"].map((field) => (
              <div key={field}>
                <label className="block text-sm font-semibold mb-2 text-gray-700 capitalize">
                  {field === "dob" ? "Date of Birth" : field}
                </label>
                <input
                  name={field}
                  type={field === "dob" ? "date" : field === "email" ? "email" : "text"}
                  value={(user as any)[field] || ""}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-emerald-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                />
              </div>
            ))}
            <div className="flex gap-3 pt-4">
              <button
                onClick={handleSave}
                className="flex-1 bg-gradient-to-r from-emerald-500 to-green-500 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Check className="w-5 h-5" /> Save
              </button>
              <button
                onClick={() => setEditing(false)}
                className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:bg-gray-300 transition-all flex items-center justify-center gap-2"
              >
                <X className="w-5 h-5" /> Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {[ 
              { icon: <User className="w-5 h-5 text-emerald-600" />, label: "Name", value: user.name },
              { icon: <span className="text-2xl">📧</span>, label: "Email", value: user.email },
              { icon: <Calendar className="w-5 h-5 text-emerald-600" />, label: "Date of Birth", value: user.dob ? new Date(user.dob).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : "Not set" },
            ].map((info, i) => (
              <div key={i} className="flex items-center gap-3 p-4 bg-green-50 rounded-xl">
                {info.icon}
                <div>
                  <p className="text-sm text-gray-500">{info.label}</p>
                  <p className="font-semibold text-gray-800">{info.value}</p>
                </div>
              </div>
            ))}
            <button
              onClick={() => setEditing(true)}
              className="w-full mt-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2"
            >
              <Edit className="w-5 h-5" /> Edit Profile
            </button>
          </div>
        )}
      </div>

      {/* Trip Statistics Card */}
      {trips.length > 0 && (
        <div className="max-w-2xl mx-auto mt-8 bg-white rounded-3xl shadow-lg p-6 border-2 border-emerald-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-xl font-bold text-gray-800">Trip Statistics</h3>
              <p className="text-sm text-gray-500">Your travel journey at a glance</p>
            </div>
            <Map className="w-10 h-10 text-emerald-600" />
          </div>
          
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center p-4 bg-blue-50 rounded-xl">
              <p className="text-3xl font-bold text-blue-600">{trips.length}</p>
              <p className="text-xs text-gray-600 mt-1">Total Trips</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-xl">
              <p className="text-3xl font-bold text-green-600">{trips.filter(t => t.completed).length}</p>
              <p className="text-xs text-gray-600 mt-1">Completed</p>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-xl">
              <p className="text-3xl font-bold text-orange-600">{trips.filter(t => !t.completed).length}</p>
              <p className="text-xs text-gray-600 mt-1">Pending</p>
            </div>
          </div>

          {/* View Roadmap Button */}
          <button
            onClick={() => router.push('/roadmap')}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-4 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-3 group"
          >
            <MapPin className="w-6 h-6 group-hover:scale-110 transition-transform" />
            <span className="text-lg">View Your Trip Roadmap</span>
            <span className="text-2xl group-hover:translate-x-1 transition-transform">→</span>
          </button>
        </div>
      )}

      {/* Enhanced Achievements Section */}
      <div className="max-w-4xl mx-auto mt-16 bg-white rounded-3xl p-8 shadow-lg border-2 border-emerald-100">
        <h2 className="text-3xl font-bold text-center text-emerald-600 mb-8 flex items-center justify-center gap-3">
          <Trophy className="w-10 h-10 text-yellow-500" /> 
          <span className="bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
            Achievements Unlocked
          </span>
        </h2>
        <div className="text-center mb-6">
          <p className="text-gray-600">
            <span className="font-bold text-emerald-600">{trips.filter(t => t.completed).length}</span> of <span className="font-bold">{trips.length}</span> trips completed
          </p>
        </div>
        {achievements.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {achievements.map((achievement, i) => (
              <div
                key={i}
                className={`relative overflow-hidden px-6 py-5 bg-gradient-to-r ${achievement.color} rounded-2xl shadow-lg border-2 border-white transform hover:scale-105 transition-all duration-300 group`}
              >
                <div className="absolute top-0 right-0 w-20 h-20 bg-white opacity-10 rounded-full -mr-10 -mt-10"></div>
                <div className="relative flex items-center gap-4">
                  <div className="text-5xl group-hover:scale-110 transition-transform">
                    {achievement.icon}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-bold text-lg">{achievement.title}</h3>
                    <p className="text-white text-sm opacity-90">{achievement.subtitle}</p>
                    <div className="flex gap-1 mt-2">
                      {[...Array(3)].map((_, j) => (
                        <Star key={j} className="w-4 h-4 fill-yellow-300 text-yellow-300" />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Globe className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">No achievements unlocked yet.</p>
            <p className="text-gray-400 mt-2">Complete your trips to earn badges!</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;