"use client"

import React, { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Home, MapPin, Smile, Loader2, Navigation } from "lucide-react"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000';

interface Suggestion {
  destination: string
  distance: string
  description: string
  activities: string[]
  bestFor: string[]
}

export default function SuggestionsPage() {
  const router = useRouter()
  const [location, setLocation] = useState("")
  const [mood, setMood] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [error, setError] = useState("")
  const [isGettingLocation, setIsGettingLocation] = useState(false)

  // Get user's current location using browser geolocation
  const getCurrentLocation = () => {
    setIsGettingLocation(true)
    setError("")

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser")
      setIsGettingLocation(false)
      return
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords
        
        // Reverse geocode to get city name
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
            {
              headers: {
                'User-Agent': 'TravelPlannerApp/1.0'
              }
            }
          )
          const data = await response.json()
          const city = data.address.city || data.address.town || data.address.village || data.address.state
          setLocation(city || `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`)
        } catch (err) {
          // Silently fall back to coordinates if reverse geocoding fails
          setLocation(`${latitude.toFixed(2)}, ${longitude.toFixed(2)}`)
        }
        
        setIsGettingLocation(false)
      },
      (err) => {
        // Handle different geolocation errors
        let errorMessage = "Unable to get your location. Please enter it manually."
        
        switch(err.code) {
          case err.PERMISSION_DENIED:
            errorMessage = "Location access denied. Please enable location permissions and try again."
            break
          case err.POSITION_UNAVAILABLE:
            errorMessage = "Location information is unavailable. Please enter your location manually."
            break
          case err.TIMEOUT:
            errorMessage = "Location request timed out. Please try again or enter manually."
            break
        }
        
        setError(errorMessage)
        setIsGettingLocation(false)
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 0
      }
    )
  }

  const handleGetSuggestions = async () => {
    setError("")
    
    if (!location.trim()) {
      setError("Please provide your location")
      return
    }
    
    if (!mood.trim()) {
      setError("Please tell us your mood/interest")
      return
    }

    setIsLoading(true)

    try {
      // Call backend API for suggestions based on location and mood.
      // Try local Next.js proxy first (/api/proxy/get-suggestions), then upstream API.
      let response: Response | null = null;
      const body = JSON.stringify({ location, mood });

      try {
        response = await fetch('/api/proxy/get-suggestions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
        });
      } catch (proxyErr) {
        // proxy may be unavailable; try upstream directly
        try {
          response = await fetch(`${API_BASE}/get-suggestions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body,
          });
        } catch (upstreamErr) {
          response = null;
        }
      }

      if (response && response.ok) {
        const data = await response.json().catch(() => null);
        if (data && data.suggestions && data.suggestions.length > 0) {
          setSuggestions(data.suggestions);
        } else {
          setSuggestions(getMockSuggestions(location, mood));
        }
      } else {
        // No usable response; use mock suggestions
        setSuggestions(getMockSuggestions(location, mood));
      }
    } catch (err: any) {
      setSuggestions(getMockSuggestions(location, mood));
    } finally {
      setIsLoading(false);
    }
  }

  // Mock suggestions based on mood (fallback when backend is unavailable)
  const getMockSuggestions = (userLocation: string, userMood: string): Suggestion[] => {
  const moodLower = userMood.toLowerCase();
  const suggestions: Suggestion[] = [];

  // 🌿 RELAXATION / CALM / PEACE
  if (moodLower.includes("relaxation") || moodLower.includes("calm") || moodLower.includes("peace")) {
    suggestions.push(
      {
        destination: "Munnar, Kerala",
        distance: "~160 km from Kochi",
        description: "A peaceful hill station known for tea plantations, cool climate, and misty mountains.",
        activities: ["Tea estate tours", "Photo Point", "Eravikulam National Park", "Boating"],
        bestFor: ["Relaxation", "Nature", "Couples"]
      },
      {
        destination: "Kodaikanal, Tamil Nadu",
        distance: "~120 km from Madurai",
        description: "A tranquil hill town with serene lakes, pine forests, and breathtaking viewpoints.",
        activities: ["Boating in Kodai Lake", "Coaker's Walk", "Pine Forest", "Silver Cascade Falls"],
        bestFor: ["Relaxation", "Nature", "Honeymoon"]
      }
    );
  }

  // ⚡ ADVENTURE / THRILL / ACTIVE
  if (moodLower.includes("adventure") || moodLower.includes("thrill") || moodLower.includes("active")) {
    suggestions.push(
      {
        destination: "Valparai, Tamil Nadu",
        distance: "~110 km from Coimbatore",
        description: "A lush green hill region popular for trekking, wildlife spotting, and scenic viewpoints.",
        activities: ["Trekking", "Sholayar Dam", "Tea estate trails", "Wildlife spotting"],
        bestFor: ["Adventure", "Nature", "Trek lovers"]
      },
      {
        destination: "Wayanad, Kerala",
        distance: "~85 km from Kozhikode",
        description: "A top adventure destination with caves, waterfalls, and jungle trails.",
        activities: ["Edakkal Caves", "Chembra Peak Trek", "Meenmutty Falls", "Ziplining"],
        bestFor: ["Adventure", "Groups", "Nature lovers"]
      }
    );
  }

  // ❤️ ROMANTIC / COUPLES / LOVE
  if (moodLower.includes("romantic") || moodLower.includes("couple") || moodLower.includes("love")) {
    suggestions.push(
      {
        destination: "Ooty, Tamil Nadu",
        distance: "~85 km from Coimbatore",
        description: "A classic honeymoon destination with pleasant weather, lakes, and tea gardens.",
        activities: ["Boat ride", "Botanical Gardens", "Doddabetta Peak", "Tea Factory tour"],
        bestFor: ["Couples", "Honeymoon", "Romantic getaways"]
      },
      {
        destination: "Kumarakom, Kerala",
        distance: "~55 km from Kochi",
        description: "A romantic backwater destination with houseboats and peaceful lakeside resorts.",
        activities: ["Houseboat cruise", "Bird Sanctuary", "Lakeside walks"],
        bestFor: ["Couples", "Romantic", "Relaxation"]
      }
    );
  }

  // 🏛 CULTURE / HISTORY / EXPLORATION
  if (moodLower.includes("explore") || moodLower.includes("cultural") || moodLower.includes("history")) {
    suggestions.push(
      {
        destination: "Madurai, Tamil Nadu",
        distance: "~450 km from Chennai",
        description: "The cultural capital of Tamil Nadu with centuries-old temples and vibrant markets.",
        activities: ["Meenakshi Amman Temple", "Thirumalai Nayakkar Palace", "Street food tours"],
        bestFor: ["Culture", "History", "Photography"]
      },
      {
        destination: "Thiruvananthapuram, Kerala",
        distance: "~220 km from Kochi",
        description: "A heritage-rich coastal city blending temples, beaches, and museums.",
        activities: ["Padmanabhaswamy Temple", "Kovalam Beach", "Napier Museum"],
        bestFor: ["History", "Culture", "Exploration"]
      }
    );
  }
  if (
    moodLower.includes("nature") ||
    moodLower.includes("green") ||
    moodLower.includes("forest") ||
    moodLower.includes("hill") ||
    moodLower.includes("mountain")
) {
    suggestions.push(
      {
        destination: "Kotagiri, Tamil Nadu",
        distance: "~65 km from Coimbatore",
        description: "A peaceful hill station in the Nilgiris, surrounded by dense forests and rolling tea gardens.",
        activities: ["Catherine Falls", "Longwood Shola Forest", "Tea factory tours", "Viewpoints"],
        bestFor: ["Calm nature vibes", "Photography", "Trekking"],
      },
      {
        destination: "Meghamalai, Tamil Nadu",
        distance: "~120 km from Theni",
        description: "A mist-covered mountain range rich in wildlife, lush greenery, and untouched landscapes.",
        activities: ["Highwavys Dam", "Tea estates", "Vellimalai viewpoint", "Wildlife watching"],
        bestFor: ["Offbeat nature", "Peace", "Adventure"],
      },
      {
        destination: "Agumbe, Karnataka",
        distance: "~100 km from Mangalore",
        description: "Known as the ‘Cherrapunji of South India’, famous for rainforests, sunsets, and biodiversity.",
        activities: ["Rainforest treks", "Kudlu Teertha Falls", "Sunset point", "Herpetology exploration"],
        bestFor: ["Rainforest lovers", "Trekking", "Photography"],
      },
      {
        destination: "Yercaud, Tamil Nadu",
        distance: "~30 km from Salem",
        description: "A quiet hill station around a beautiful lake, surrounded by dense greenery and cool climate.",
        activities: ["Yercaud Lake", "Shevaroy Temple", "Pagoda Point", "Botanical Garden"],
        bestFor: ["Nature trips", "Family outings", "Relaxation"],
      }
    );
}

if (
  moodLower.includes("beach") ||
  moodLower.includes("sea") ||
  moodLower.includes("ocean") ||
  moodLower.includes("coast") ||
  moodLower.includes("sunset")
) {
  suggestions.push(
    {
      destination: "Mahabalipuram, Tamil Nadu",
      distance: "~55 km from Chennai",
      description: "A coastal heritage town known for sandy beaches, temples, and stunning sunsets.",
      activities: ["Beach walk", "Shore Temple", "Cave temples", "Water sports"],
      bestFor: ["Beach lovers", "Culture", "Photography"],
    },
    {
      destination: "Varkala, Kerala",
      distance: "~45 km from Trivandrum",
      description: "A unique beach with dramatic cliffs, clear waters, and a peaceful vibe perfect for rejuvenation.",
      activities: ["Cliffside cafes", "Swimming", "Sunset views", "Ayurvedic spas"],
      bestFor: ["Relaxation", "Beach", "Backpackers"],
    }
  );
}

  // 🌍 DEFAULT – GENERAL POPULAR PLACES IN TN + KERALA
  if (suggestions.length === 0) {
    suggestions.push(
      {
        destination: "Pondicherry (Puducherry)",
        distance: "~160 km from Chennai",
        description: "A coastal town with French charm, clean beaches, and peaceful streets.",
        activities: ["Promenade Beach", "Auroville", "White Town exploration"],
        bestFor: ["Relaxation", "Beach lovers", "Culture"]
      },
      {
        destination: "Kanyakumari, Tamil Nadu",
        distance: "~90 km from Thirunelveli",
        description: "Southernmost point of India, known for sunrise, sunset, and Vivekananda Rock.",
        activities: ["Sunset view", "Boat ride", "Vivekananda Rock", "Temple visit"],
        bestFor: ["Photography", "Family trips", "Nature lovers"]
      }
    );
  }

  return suggestions;
};

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-emerald-50">
      <div className="container mx-auto px-4 py-8">
        {/* Back to Home Button */}
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => router.push("/home")}
            className="bg-white shadow p-2 rounded-full hover:scale-105 transition"
            title="Go to Home"
          >
            <Home className="text-teal-600 w-5 h-5" />
          </Button>
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent mb-4">
            ✨ Discover Your Perfect Getaway
          </h1>
          <p className="text-lg text-gray-600">Tell us where you are and how you're feeling, and we'll suggest the perfect destinations nearby!</p>
        </div>

        {/* Input Card */}
        <div className="max-w-2xl mx-auto mb-8">
          <Card className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-6 w-6 text-teal-600" />
                Where are you & what's your vibe?
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {error && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                  {error}
                </div>
              )}

              {/* Location Input */}
              <div className="space-y-2">
                <Label htmlFor="location">📍 Your Current Location</Label>
                <div className="flex gap-2">
                  <Input
                    id="location"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g., Delhi, Mumbai, Bangalore"
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={getCurrentLocation}
                    disabled={isGettingLocation}
                    className="flex items-center gap-2"
                  >
                    {isGettingLocation ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Navigation className="h-4 w-4" />
                    )}
                    Auto-detect
                  </Button>
                </div>
                <p className="text-xs text-gray-500">We'll suggest destinations near you</p>
              </div>

              {/* Mood Input */}
              <div className="space-y-2">
                <Label htmlFor="mood">😊 What's your mood / interest?</Label>
                <Input
                  id="mood"
                  value={mood}
                  onChange={(e) => setMood(e.target.value)}
                  placeholder="e.g., adventure, relaxation, romantic, cultural, nature"
                />
                <p className="text-xs text-gray-500">Examples: "looking for adventure", "need to relax", "want romance", "love history"</p>
              </div>

              {/* Mood Suggestions */}
              <div className="flex flex-wrap gap-2">
                <span className="text-sm text-gray-600">Quick picks:</span>
                {["Adventure 🏔", "Relaxation 🧘", "Romantic 💕", "Cultural 🏛", "Nature 🌲", "Beach 🏖"].map((moodOption) => (
                  <button
                    key={moodOption}
                    onClick={() => setMood(moodOption.split(' ')[0])}
                    className="px-3 py-1 text-sm bg-teal-100 hover:bg-teal-200 text-teal-700 rounded-full transition"
                  >
                    {moodOption}
                  </button>
                ))}
              </div>

              <Button
                onClick={handleGetSuggestions}
                disabled={isLoading}
                className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Finding perfect spots...
                  </>
                ) : (
                  <>
                    <Smile className="mr-2 h-5 w-5" />
                    Get Personalized Suggestions
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Suggestions Results */}
        {suggestions.length > 0 && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
              🎯 Perfect Destinations for You
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {suggestions.map((suggestion, index) => (
                <Card key={index} className="bg-white/90 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all hover:scale-105">
                  <CardHeader>
                    <CardTitle className="text-xl text-teal-600">
                      {suggestion.destination}
                    </CardTitle>
                    <p className="text-sm text-gray-500">{suggestion.distance}</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-gray-700">{suggestion.description}</p>
                    
                    <div>
                      <h4 className="font-semibold text-sm mb-2">🎯 Activities:</h4>
                      <div className="flex flex-wrap gap-1">
                        {suggestion.activities.map((activity, i) => (
                          <span key={i} className="text-xs bg-cyan-100 text-cyan-700 px-2 py-1 rounded">
                            {activity}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-sm mb-2">✨ Best For:</h4>
                      <div className="flex flex-wrap gap-1">
                        {suggestion.bestFor.map((tag, i) => (
                          <span key={i} className="text-xs bg-teal-100 text-teal-700 px-2 py-1 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    <Button
                      onClick={() => router.push(`/trip?destination=${encodeURIComponent(suggestion.destination)}`)}
                      className="w-full bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700"
                    >
                      Plan Trip Here →
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}