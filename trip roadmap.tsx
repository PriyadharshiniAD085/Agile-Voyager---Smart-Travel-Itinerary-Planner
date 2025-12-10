"use client";

import React, { useState, useEffect } from "react";
import { Home, MapPin, X, Calendar, CheckCircle, Clock, DollarSign, Users, ArrowLeft, Camera } from "lucide-react";
import { useRouter } from "next/navigation";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

interface Trip {
  id: number;
  destination: string;
  year: number;
  days: number;
  type: "Solo" | "Group";
  members?: number;
  completed?: boolean;
  budget?: number;
  trip_type?: string;
  total_budget?: number;
}

const RoadmapPage = () => {
  const router = useRouter();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTrip, setActiveTrip] = useState<number | null>(null);
  const [markingComplete, setMarkingComplete] = useState<number | null>(null);
  const [uploadedPhotos, setUploadedPhotos] = useState<{[key: number]: string}>({});
  const [uploading, setUploading] = useState<number | null>(null);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const storedEmail = typeof window !== 'undefined' ? localStorage.getItem('userEmail') : null;
        
        if (!storedEmail) {
          setLoading(false);
          return;
        }

        // Get user ID from email
        const usersRes = await fetch(`${API_BASE}/users`);
        if (!usersRes.ok) {
          console.error('Failed to fetch users');
          setLoading(false);
          return;
        }

        const usersJson = await usersRes.json();
        const users = usersJson.users || [];
        const currentUser = users.find((u: any) => u.email === storedEmail);

        if (!currentUser) {
          console.error('User not found');
          setLoading(false);
          return;
        }

        // Fetch all trips for this user
        const tripsRes = await fetch(`${API_BASE}/trips/user/${currentUser.id}/all`);
        if (tripsRes.ok) {
          const tripsJson = await tripsRes.json();
          const tripsData = tripsJson.trips || [];
          
          const formattedTrips: Trip[] = tripsData.map((t: any) => ({
            id: t.id,
            destination: t.destination,
            year: t.year || new Date().getFullYear(),
            days: t.days || 1,
            type: t.trip_type === 'Group' ? 'Group' : 'Solo',
            members: t.members || undefined,
            completed: Boolean(t.completed),
            budget: parseFloat(t.total_budget) || 0
          }));
          
          setTrips(formattedTrips);
        }
        
        setLoading(false);
      } catch (error) {
        console.error('Error fetching trips:', error);
        setLoading(false);
      }
    };

    fetchTrips();
  }, []);

  const handlePhotoUpload = async (tripId: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Check if it's an image
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file');
      return;
    }

    setUploading(tripId);

    try {
      // Convert image to base64 for storage
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setUploadedPhotos(prev => ({
          ...prev,
          [tripId]: base64String
        }));
        setUploading(null);
      };
      reader.onerror = () => {
        alert('Failed to read the image file');
        setUploading(null);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error uploading photo:', error);
      alert('Failed to upload photo. Please try again.');
      setUploading(null);
    }
  };

  const handleMarkTripComplete = async (tripId: number) => {
    setMarkingComplete(tripId);
    
    try {
      const response = await fetch(`${API_BASE}/trips/${tripId}/complete`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ completed: true })
      });

      if (response.ok) {
        setTrips(trips.map(trip => 
          trip.id === tripId 
            ? { ...trip, completed: true }
            : trip
        ));
        console.log('✅ Trip marked as completed');
      } else {
        console.error('Failed to update trip completion status');
        alert('Failed to update trip status. Please try again.');
      }
    } catch (error) {
      console.error('Error updating trip:', error);
      alert('Failed to update trip status. Please try again.');
    } finally {
      setMarkingComplete(null);
    }
  };

  const getRoadmapPositions = () => {
    const sortedTrips = [...trips].sort((a, b) => a.year - b.year);
    const positions: { x: number; y: number }[] = [];
    
    sortedTrips.forEach((_, index) => {
      const row = Math.floor(index / 3);
      const col = index % 3;
      const zigzag = row % 2 === 0 ? col : 2 - col;
      
      positions.push({
        x: zigzag * 250 + 125,
        y: row * 200 + 100
      });
    });
    
    return positions;
  };

  const sortedTrips = [...trips].sort((a, b) => a.year - b.year);
  const roadmapPositions = getRoadmapPositions();
  const dayColors = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444', 
    '#8B5CF6', '#EC4899', '#14B8A6'
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-emerald-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-semibold">Loading your roadmap...</p>
        </div>
      </div>
    );
  }

  if (trips.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white p-6">
        <div className="flex gap-3 mb-8">
          <button
            onClick={() => router.push('/profile')}
            className="bg-white shadow-lg p-3 rounded-full hover:scale-110 transition-transform"
            title="Back to Profile"
          >
            <ArrowLeft className="text-emerald-600 w-6 h-6" />
          </button>
          <button
            onClick={() => router.push('/home')}
            className="bg-white shadow-lg p-3 rounded-full hover:scale-110 transition-transform"
            title="Go to Home"
          >
            <Home className="text-emerald-600 w-6 h-6" />
          </button>
        </div>

        <div className="max-w-2xl mx-auto text-center mt-20">
          <div className="bg-white rounded-3xl shadow-xl p-12 border-4 border-emerald-200">
            <MapPin className="w-20 h-20 text-gray-300 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-gray-800 mb-4">No Trips Yet</h2>
            <p className="text-gray-600 mb-8">Start planning your first adventure to see your travel roadmap!</p>
            <button
              onClick={() => router.push('/trip')}
              className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold hover:shadow-lg transition-all"
            >
              Plan Your First Trip
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white p-6">
      {/* Navigation */}
      <div className="flex gap-3 mb-8">
        <button
          onClick={() => router.push('/profile')}
          className="bg-white shadow-lg p-3 rounded-full hover:scale-110 transition-transform"
          title="Back to Profile"
        >
          <ArrowLeft className="text-emerald-600 w-6 h-6" />
        </button>
        <button
          onClick={() => router.push('/home')}
          className="bg-white shadow-lg p-3 rounded-full hover:scale-110 transition-transform"
          title="Go to Home"
        >
          <Home className="text-emerald-600 w-6 h-6" />
        </button>
      </div>

      {/* Header */}
      <div className="max-w-6xl mx-auto mb-12">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600 mb-4">
            🗺️ Your Travel Roadmap
          </h1>
          <p className="text-gray-600 text-lg">Journey through your adventures - Click any destination for details!</p>
          
          {/* Stats Bar */}
          <div className="flex justify-center gap-8 mt-8">
            <div className="bg-white px-6 py-3 rounded-full shadow-md">
              <span className="text-2xl font-bold text-blue-600">{trips.length}</span>
              <span className="text-gray-600 ml-2">Total Trips</span>
            </div>
            <div className="bg-white px-6 py-3 rounded-full shadow-md">
              <span className="text-2xl font-bold text-green-600">{trips.filter(t => t.completed).length}</span>
              <span className="text-gray-600 ml-2">Completed</span>
            </div>
            <div className="bg-white px-6 py-3 rounded-full shadow-md">
              <span className="text-2xl font-bold text-orange-600">{trips.filter(t => !t.completed).length}</span>
              <span className="text-gray-600 ml-2">Pending</span>
            </div>
          </div>
        </div>
      </div>

      {/* Roadmap */}
      <div className="max-w-6xl mx-auto mb-12">
        <div 
          className="relative"
          style={{ minHeight: `${Math.ceil(sortedTrips.length / 3) * 200 + 100}px` }}
        >
          {/* Connection Lines */}
          <svg className="absolute top-0 left-0 w-full h-full pointer-events-none" style={{ zIndex: 1 }}>
            {sortedTrips.map((_, index) => {
              if (index === sortedTrips.length - 1) return null;
              const start = roadmapPositions[index];
              const end = roadmapPositions[index + 1];
              const trip = sortedTrips[index];
              
              return (
                <line
                  key={`line-${index}`}
                  x1={start.x}
                  y1={start.y}
                  x2={end.x}
                  y2={end.y}
                  stroke={trip.completed ? "#10b981" : "#d1d5db"}
                  strokeWidth="4"
                  strokeDasharray={trip.completed ? "0" : "10,5"}
                />
              );
            })}
          </svg>

          {/* Trip Nodes */}
          {sortedTrips.map((trip, index) => {
            const position = roadmapPositions[index];
            const isActive = activeTrip === trip.id;

            return (
              <div
                key={trip.id}
                className="absolute"
                style={{
                  left: `${position.x}px`,
                  top: `${position.y}px`,
                  transform: 'translate(-50%, -50%)',
                  zIndex: isActive ? 30 : 10
                }}
              >
                {/* Trip Node */}
                <div
                  onClick={() => setActiveTrip(isActive ? null : trip.id)}
                  className="relative cursor-pointer group"
                >
                  <div
                    className={`w-24 h-24 rounded-full flex items-center justify-center shadow-2xl border-4 transition-all duration-300
                    ${trip.completed 
                      ? 'border-green-400 bg-gradient-to-br from-green-400 to-emerald-600' 
                      : 'border-gray-300 bg-gradient-to-br from-gray-200 to-gray-400'
                    } ${isActive ? 'ring-4 ring-yellow-400 scale-110' : 'group-hover:scale-105'}`}
                  >
                    <MapPin className={`w-10 h-10 ${trip.completed ? 'text-white' : 'text-gray-600'} drop-shadow-lg`} />
                    
                    {/* Status Icon */}
                    <div className={`absolute -top-2 -right-2 w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center
                      ${trip.completed ? 'bg-green-500' : 'bg-orange-400'}`}>
                      {trip.completed ? (
                        <CheckCircle className="w-5 h-5 text-white" />
                      ) : (
                        <Clock className="w-5 h-5 text-white" />
                      )}
                    </div>
                  </div>
                  
                  {/* Destination Label */}
                  <div className="text-center mt-3">
                    <p className="font-bold text-gray-800 text-sm bg-white px-3 py-1 rounded-full shadow-md inline-block">
                      {trip.destination}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">{trip.year}</p>
                  </div>
                </div>

                {/* Detailed Popup */}
                {isActive && (
                  <div
                    className="absolute bg-white border-2 border-emerald-300 rounded-2xl shadow-2xl p-6 w-80 text-sm text-gray-700 z-40 top-32 left-1/2 transform -translate-x-1/2 animate-fade-in"
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveTrip(null);
                      }}
                      className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 bg-gray-100 rounded-full p-1.5 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    
                    <h3 className="font-bold text-emerald-600 text-xl mb-4">{trip.destination}</h3>
                    
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                        <Calendar className="w-5 h-5 text-emerald-600" />
                        <div>
                          <p className="text-xs text-gray-500">Year</p>
                          <p className="font-semibold">{trip.year}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                        <Clock className="w-5 h-5 text-emerald-600" />
                        <div>
                          <p className="text-xs text-gray-500">Duration</p>
                          <p className="font-semibold">{trip.days} days</p>
                        </div>
                      </div>
                      
                      {trip.type === "Group" && trip.members && (
                        <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                          <Users className="w-5 h-5 text-emerald-600" />
                          <div>
                            <p className="text-xs text-gray-500">Travelers</p>
                            <p className="font-semibold">{trip.members} members</p>
                          </div>
                        </div>
                      )}
                      
                      {trip.budget && trip.budget > 0 && (
                        <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-lg">
                          <DollarSign className="w-5 h-5 text-emerald-600" />
                          <div>
                            <p className="text-xs text-gray-500">Budget</p>
                            <p className="font-semibold">₹{trip.budget.toLocaleString()}</p>
                          </div>
                        </div>
                      )}
                      
                      <div className="mt-4 pt-4 border-t border-gray-200">
                        <div className="flex items-center justify-between mb-3">
                          <p className="font-semibold flex items-center gap-2">
                            {trip.completed ? (
                              <>
                                <CheckCircle className="w-5 h-5 text-green-600" />
                                <span className="text-green-600">Trip Completed</span>
                              </>
                            ) : (
                              <>
                                <Clock className="w-5 h-5 text-orange-500" />
                                <span className="text-orange-500">Pending</span>
                              </>
                            )}
                          </p>
                        </div>
                        
                        {!trip.completed && (
                          <div className="space-y-3">
                            {/* Photo Upload Section */}
                            {!uploadedPhotos[trip.id] ? (
                              <div className="border-2 border-dashed border-emerald-300 rounded-lg p-4 bg-emerald-50">
                                <label 
                                  htmlFor={`photo-upload-${trip.id}`}
                                  className="cursor-pointer flex flex-col items-center gap-2"
                                >
                                  <div className="bg-emerald-100 p-3 rounded-full">
                                    <Camera className="w-6 h-6 text-emerald-600" />
                                  </div>
                                  <p className="text-sm font-semibold text-emerald-700">
                                    {uploading === trip.id ? 'Uploading...' : 'Upload Geotag Photo'}
                                  </p>
                                  <p className="text-xs text-gray-600 text-center">
                                    Upload a photo from your trip location to mark as completed
                                  </p>
                                  <input
                                    id={`photo-upload-${trip.id}`}
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => handlePhotoUpload(trip.id, e)}
                                    disabled={uploading === trip.id}
                                  />
                                  {uploading === trip.id && (
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-emerald-600 mt-2"></div>
                                  )}
                                </label>
                              </div>
                            ) : (
                              <div className="space-y-3">
                                {/* Photo Preview */}
                                <div className="relative rounded-lg overflow-hidden border-2 border-emerald-300">
                                  <img 
                                    src={uploadedPhotos[trip.id]} 
                                    alt="Trip geotag" 
                                    className="w-full h-40 object-cover"
                                  />
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setUploadedPhotos(prev => {
                                        const newPhotos = {...prev};
                                        delete newPhotos[trip.id];
                                        return newPhotos;
                                      });
                                    }}
                                    className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full hover:bg-red-600 transition"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                                    <p className="text-white text-xs font-semibold flex items-center gap-1">
                                      <CheckCircle className="w-4 h-4" />
                                      Photo uploaded successfully
                                    </p>
                                  </div>
                                </div>
                                
                                {/* Mark as Complete Button - Only shows after upload */}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMarkTripComplete(trip.id);
                                  }}
                                  disabled={markingComplete === trip.id}
                                  className={`w-full py-2.5 rounded-lg font-semibold transition-all flex items-center justify-center gap-2
                                    bg-gradient-to-r from-emerald-500 to-green-500 text-white hover:shadow-lg
                                    ${markingComplete === trip.id ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                  {markingComplete === trip.id ? (
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                  ) : (
                                    <>
                                      <CheckCircle className="w-5 h-5" />
                                      Mark as Completed
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RoadmapPage;