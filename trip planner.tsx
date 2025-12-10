// Complete updated code with fixed error handling

"use client"

import React, { useState, useMemo } from "react"
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Home } from "lucide-react";
import { Plane, Sparkles, CheckCircle, AlertCircle, MapPin } from "lucide-react"

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001"

// Interfaces
interface TravelFormData {
  destination: string
  departureCity: string
  departureDate: string
  returnDate: string
  flightBudget: string
  accommodationBudget: string
  tripBudget: string
  tripType: string
  numberOfPeople: string
  rentCar: boolean
  needsFlight: boolean
  dob: string
  userId: string
  email?: string
}

interface Attraction {
  name: string
  lat: number
  lng: number
  day: number
  description?: string
  weather?: string
  temp?: number
}

// Interactive Map Component with actual map display
function MapComponent({ itinerary, destination }: { itinerary: Attraction[], destination?: string }) {
  // If no destination and no itinerary, nothing to show
  if ((!itinerary || itinerary.length === 0) && !destination) return null

  // Colors for each day
  const dayColors = [
    '#3B82F6', // Blue - Day 1
    '#10B981', // Green - Day 2
    '#F59E0B', // Orange - Day 3
    '#EF4444', // Red - Day 4
    '#8B5CF6', // Purple - Day 5
    '#EC4899', // Pink - Day 6
    '#14B8A6', // Teal - Day 7
  ]

  // Group attractions by day
  const dayGroups: { [key: number]: Attraction[] } = {}
  itinerary.forEach(a => {
    if (!dayGroups[a.day]) dayGroups[a.day] = []
    dayGroups[a.day].push(a)
  })

  const days = Object.keys(dayGroups).sort((a, b) => Number(a) - Number(b))

  return (
    <div className="rounded-lg overflow-hidden shadow-xl border border-slate-200 bg-white">
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Your Itinerary Map
        </h3>
        <p className="text-sm text-blue-100 mt-1">Each day shown in different colors</p>
      </div>

      {/* Map preview */}
      <div className="w-full h-64">
        {(() => {
          // If we have valid coords, render bbox+marker map
          const validCoords = itinerary && itinerary.some(i => Number.isFinite(i.lat) && Number.isFinite(i.lng))
          if (validCoords) {
            const lats = itinerary.map(i => i.lat)
            const lngs = itinerary.map(i => i.lng)
            const minLat = Math.min(...lats)
            const maxLat = Math.max(...lats)
            const minLng = Math.min(...lngs)
            const maxLng = Math.max(...lngs)
            const padLat = Math.max(0.01, (maxLat - minLat) * 0.2)
            const padLng = Math.max(0.01, (maxLng - minLng) * 0.2)
            const bbox = `${minLng - padLng},${minLat - padLat},${maxLng + padLng},${maxLat + padLat}`
            const centerLat = (minLat + maxLat) / 2
            const centerLng = (minLng + maxLng) / 2
            const marker = `${centerLat},${centerLng}`
            const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${marker}`
            return (
              <iframe
                title="Itinerary map"
                src={src}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
              />
            )
          }

          // Otherwise, fall back to an OSM search embed for the destination name (no coords required)
          if (destination) {
            const q = encodeURIComponent(destination)
            const src = `https://www.openstreetmap.org/export/embed.html?query=${q}`
            return (
              <iframe
                title="Destination map"
                src={src}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
              />
            )
          }

          return null
        })()}
      </div>

      {/* Legend */}
      <div className="p-4 bg-slate-50 border-b">
        <div className="flex flex-wrap gap-3">
          {days.map((day) => (
            <div key={day} className="flex items-center gap-2">
              <div 
                className="w-4 h-4 rounded-full border-2 border-white shadow-md"
                style={{ backgroundColor: dayColors[(Number(day) - 1) % dayColors.length] }}
              />
              <span className="text-sm font-medium text-slate-700">
                Day {day} ({dayGroups[Number(day)].length} places)
              </span>
            </div>
          ))}
        </div>
      </div>
      
      {/* List of attractions grouped by day */}
      <div className="p-4 space-y-4 max-h-96 overflow-y-auto">
        {days.map((day) => (
          <div key={day}>
            <div className="flex items-center gap-2 mb-2">
              <div 
                className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white shadow-md text-sm"
                style={{ backgroundColor: dayColors[(Number(day) - 1) % dayColors.length] }}
              >
                {day}
              </div>
              <h4 className="font-bold text-slate-900">Day {day}</h4>
            </div>
            <div className="space-y-2 ml-10">
              {dayGroups[Number(day)].map((attraction, idx) => (
                <div 
                  key={idx} 
                  className="p-3 rounded-lg border-l-4 bg-white hover:shadow-md transition-all"
                  style={{ 
                    borderColor: dayColors[(Number(day) - 1) % dayColors.length],
                    backgroundColor: `${dayColors[(Number(day) - 1) % dayColors.length]}08`
                  }}
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 w-6 h-6 bg-white rounded-full flex items-center justify-center font-semibold text-xs border-2"
                      style={{ borderColor: dayColors[(Number(day) - 1) % dayColors.length] }}
                    >
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h5 className="font-semibold text-slate-900 text-sm">{attraction.name}</h5>
                      {attraction.description && (
                        <p className="text-xs text-slate-600 mt-1">{attraction.description}</p>
                      )}
                      {attraction.weather && (
                        <div className="mt-2 inline-flex items-center gap-1 text-xs px-2 py-1 rounded bg-white border"
                          style={{ borderColor: dayColors[(Number(day) - 1) % dayColors.length] }}
                        >
                          🌤️ {attraction.weather}
                          {attraction.temp && ` • ${attraction.temp}°C`}
                        </div>
                      )}
                      <div className="mt-2 flex gap-3 text-xs">
                        <span className="text-slate-500">
                          📍 {attraction.lat.toFixed(4)}, {attraction.lng.toFixed(4)}
                        </span>
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${attraction.lat},${attraction.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 underline"
                        >
                          View →
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Map removed per user request - only the list/legend remains */}
    </div>
  )
}


export default function TravelApp() {
  const router = useRouter();
  const [formData, setFormData] = useState<TravelFormData>({
    destination: "",
    departureCity: "",
    departureDate: "",
    returnDate: "",
    flightBudget: "",
    accommodationBudget: "",
    tripBudget: "",
    tripType: "",
    numberOfPeople: "",
    rentCar: false,
    needsFlight: true,
    dob: "",
    userId: "user123",
  })

  const [response, setResponse] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [itinerary, setItinerary] = useState<Attraction[]>([])
  const [error, setError] = useState("")
  const [confirmLoading, setConfirmLoading] = useState(false)
  const [confirmSuccess, setConfirmSuccess] = useState<string | null>(null)
  const [packingList, setPackingList] = useState<string>("")
  const [bestTravelDate, setBestTravelDate] = useState<string>("")
  const [weatherAnalysis, setWeatherAnalysis] = useState<string>("")
  const [showDateSuggestion, setShowDateSuggestion] = useState(false)
  const [popularPlaces, setPopularPlaces] = useState<string>("")
  const [thingsToDo, setThingsToDo] = useState<string>("")
  
  const confirmButtonText = useMemo(() => {
    if (confirmLoading) return 'Sending...'
    if (confirmSuccess) return `Sent ✓ (${confirmSuccess})`
    return 'Confirm & Send Email'
  }, [confirmLoading, confirmSuccess])

  // Prevent very short loading flashes by ensuring a minimal visible duration
  const MIN_LOADING_MS = 900
  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

  const handleInputChange = (field: keyof TravelFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  // Generate a basic packing list based on trip parameters
  const generatePackingList = (form: TravelFormData, days: number, weatherDesc?: string | null) => {
    const items = new Set<string>()
    // Essentials
    items.add('Passport / ID')
    items.add('Phone & charger')
    items.add('Wallet / Cards / Cash')
    items.add('Travel insurance info')

    // Clothing estimate
    const shirts = Math.min(7, Math.max(1, days))
    const pants = Math.max(1, Math.ceil(days / 2))
    items.add(`${shirts}x shirts/tops`)
    items.add(`${pants}x pants/shorts`)

    // Trip type specifics
    switch ((form.tripType || '').toLowerCase()) {
      case 'adventure':
        items.add('Hiking shoes')
        items.add('Daypack')
        items.add('Sunscreen')
        break
      case 'relaxation':
        items.add('Swimwear')
        items.add('Flip flops')
        break
      case 'business':
        items.add('Laptop & charger')
        items.add('Business attire')
        break
      case 'romantic':
        items.add('Smart casual outfit')
        break
      case 'family':
        items.add('Kids essentials / diapers')
        items.add('First aid kit')
        break
      case 'solo':
        items.add('Portable charger')
        items.add('Safety alarm')
        break
      default:
        break
    }

    if (form.needsFlight) items.add('Boarding pass / e-ticket')
    if (form.rentCar) items.add('Driver license + international permit (if needed)')

    // Weather hints
    const w = (weatherDesc || '').toLowerCase()
    if (w.includes('rain')) items.add('Light rain jacket / umbrella')
    if (w.includes('cold') || w.includes('snow') || w.includes('freeze')) items.add('Warm jacket / gloves')
    if (w.includes('hot') || w.includes('sunny')) items.add('Sunglasses & hat')

    // Small extras
    items.add('Toiletries (toothbrush, toothpaste)')
    items.add('Medications')

    return Array.from(items).join('\n• ')
  }

    
  // Fetch popular places and activities from backend
  const fetchPopularPlacesAndActivities = async (destination: string, tripType: string) => {
    try {
      const res = await fetch(`${API_BASE}/popular-places`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination, trip_type: tripType }),
      })
    
      if (res.ok) {
        const data = await res.json()
        return {
          places: data.places || "No popular places available",
          activities: data.activities || "No activities available"
        }
      }
    } catch (error) {
      console.warn("Failed to fetch popular places:", error)
    }
  
  // Fallback if API fails
    return {
      places: `Popular attractions in ${destination} - Check local tourism websites for recommendations`,
      activities: `Activities based on ${tripType} trip type - Explore local guides for suggestions`
    }
  }
  // Geocode destination name to lat/lon using Nominatim
  const geocodeDestination = async (q: string): Promise<{ lat: number, lon: number } | null> => {
    try {
      const res = await fetch(`http://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&limit=1`, {
        headers: { 'User-Agent': 'ai-trip/1.0 (+https://example.com)' }
      })
      if (!res.ok) return null
      const arr = await res.json()
      if (!arr || arr.length === 0) return null
      const item = arr[0]
      return { lat: Number(item.lat), lon: Number(item.lon) }
    } catch (e) {
      return null
    }
  }

  // Fetch nearby POIs from Overpass given lat/lon — returns up to `limit` attractions
  // Fetch nearby POIs from Overpass given lat/lon — returns up to `limit` attractions
  // Enhanced to prioritize famous landmarks and popular places
  const fetchPOIsOverpass = async (lat: number, lon: number, radius = 15000, limit = 15) : Promise<Attraction[]> => {
    try {
      const q = `
      [out:json][timeout:25];
      (
        node(around:${radius},${lat},${lon})[tourism~"attraction|museum|theme_park|zoo|viewpoint|gallery"];
        way(around:${radius},${lat},${lon})[tourism~"attraction|museum|theme_park|zoo|viewpoint|gallery"];
        relation(around:${radius},${lat},${lon})[tourism~"attraction|museum|theme_park|zoo|viewpoint|gallery"];
        node(around:${radius},${lat},${lon})[historic~"monument|castle|ruins|archaeological_site|memorial"];
        way(around:${radius},${lat},${lon})[historic~"monument|castle|ruins|archaeological_site|memorial"];
        relation(around:${radius},${lat},${lon})[historic~"monument|castle|ruins|archaeological_site|memorial"];
        node(around:${radius},${lat},${lon})[leisure~"park|nature_reserve|water_park"];
        way(around:${radius},${lat},${lon})[leisure~"park|nature_reserve|water_park"];
        relation(around:${radius},${lat},${lon})[leisure~"park|nature_reserve|water_park"];
        node(around:${radius},${lat},${lon})[amenity~"place_of_worship"][religion];
        way(around:${radius},${lat},${lon})[amenity~"place_of_worship"][religion];
      );
      out center ${limit * 2};
      `
      const res = await fetch('https://overpass-api.de/api/interpreter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `data=${encodeURIComponent(q)}`
      })
      if (!res.ok) return []
      const json = await res.json()
      const elems = json.elements || []
      const seen = new Set<string>()
      const out: Attraction[] = []
      
      // Priority scoring for famous/popular places
      const priorityTypes = new Set(['attraction', 'monument', 'castle', 'museum', 'theme_park', 'zoo'])
      
      // Sort by priority (famous places first)
      const sorted = elems.sort((a: any, b: any) => {
        const aType = a.tags?.tourism || a.tags?.historic || ''
        const bType = b.tags?.tourism || b.tags?.historic || ''
        const aPriority = priorityTypes.has(aType) ? 1 : 0
        const bPriority = priorityTypes.has(bType) ? 1 : 0
        return bPriority - aPriority
      })
      
      for (const el of sorted) {
        const name = el.tags?.name || el.tags?.ref || null
        if (!name) continue
        if (seen.has(name)) continue
        seen.add(name)
        const latVal = el.lat ?? el.center?.lat
        const lonVal = el.lon ?? el.center?.lon
        if (!latVal || !lonVal) continue
        
        // Enhanced description
        const type = el.tags?.tourism || el.tags?.historic || el.tags?.leisure || el.tags?.amenity || ''
        const religion = el.tags?.religion ? ` (${el.tags.religion})` : ''
        const desc = el.tags?.description || `${type}${religion}`.trim() || 'Popular attraction'
        
        out.push({ 
          name, 
          lat: Number(latVal), 
          lng: Number(lonVal), 
          day: 1, 
          description: desc.charAt(0).toUpperCase() + desc.slice(1)
        })
        if (out.length >= limit) break
      }
      return out
    } catch (e) {
      console.warn('Overpass fetch error', e)
      return []
    }
  }

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const submitStart = Date.now()
    setIsLoading(true)
    setResponse("")
    setItinerary([])
    setError("")

    try {
      // Call your FastAPI backend
      const res = await fetch("http://localhost:8001/travel-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      let data: any = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok) {
        let message = "Failed to create travel plan";
        if (data && typeof data === "object" && "detail" in data) {
          message = (data as any).detail || message;
        }
        throw new Error(message);
      }

      const attractions: Attraction[] = data

      // If backend returned no attractions, try to fetch place names from OpenStreetMap
      if (!attractions || attractions.length === 0) {
        let tripDays = 3
        try {
          if (formData.departureDate && formData.returnDate) {
            const d1 = new Date(formData.departureDate)
            const d2 = new Date(formData.returnDate)
            if (!isNaN(d1.getTime()) && !isNaN(d2.getTime()) && d2 >= d1) {
              const diff = Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24))
              tripDays = Math.max(1, diff)
            }
          }
        } catch {
          tripDays = 3
        }
        // Try to geocode destination and fetch POIs via Overpass; prefer place names instead of generic sentences
        let osmAttractions: Attraction[] = []
        try {
          const geo = await geocodeDestination(formData.destination || '')
          if (geo) {
            const pois = await fetchPOIsOverpass(geo.lat, geo.lon, 12000, 12)
            if (pois && pois.length > 0) {
              // Redistribute POIs across days (3 per day)
              const perDay = 3
              const redistributed = pois.map((a, i) => ({ ...a, day: Math.floor(i / perDay) + 1 }))
              osmAttractions = redistributed
            }
          }
        } catch (e) {
          console.warn('OSM fallback failed', e)
        }

        if (osmAttractions.length > 0) {
          // We have real place names from OSM — use those for itinerary and response
          setItinerary(osmAttractions)

          let planText = `**${formData.destination || 'Destination'} ${Math.max(1, Math.ceil(osmAttractions.length / 3))}-Day Suggested Itinerary**\n\n`
          planText += `📅 Trip: ${formData.departureDate || 'TBD'} to ${formData.returnDate || 'TBD'}\n`
          planText += `💰 Budget: ₹${formData.tripBudget || 'TBD'}\n`
          planText += `👥 Travelers: ${formData.numberOfPeople || 'TBD'}\n\n`

          const dayGroups: { [key: number]: Attraction[] } = {}
          osmAttractions.forEach(a => {
            if (!dayGroups[a.day]) dayGroups[a.day] = []
            dayGroups[a.day].push(a)
          })

          Object.keys(dayGroups).sort((a, b) => Number(a) - Number(b)).forEach(day => {
            planText += `**Day ${day}:**\n`
            dayGroups[Number(day)].forEach(a => {
              planText += `  • ${a.name}${a.description ? ` - ${a.description}` : ''}\n`
            })
            planText += '\n'
          })

          // Generate packing list with no/optional weather hints
          try {
            const packing = generatePackingList(formData, Math.max(1, Math.ceil(osmAttractions.length / 3)), null)
            setPackingList('• ' + packing)
  
  // Fetch popular places and activities from backend
            const { places, activities } = await fetchPopularPlacesAndActivities(formData.destination, formData.tripType)
            setPopularPlaces(places)
            setThingsToDo(activities)
          } catch (_) {
            setPackingList('')
            setPopularPlaces('')
            setThingsToDo('')
          }

          setResponse(planText)
          // leave isLoading to be cleared in finally to enforce MIN_LOADING_MS
          return
        }

        // If OSM fallback failed, revert to the previous textual fallback
        // Try to fetch weather even for the fallback so we can include hints
        let fallbackWeather: any = null
        try {
          const weatherRes = await fetch("http://localhost:8001/weather", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ city: formData.destination }),
          })
          if (weatherRes.ok) fallbackWeather = await weatherRes.json()
        } catch (__) {
          // ignore
        }

        let planText = `**${formData.destination || 'Destination'} ${tripDays}-Day Suggested Itinerary**\n\n`
        planText += `📅 Trip: ${formData.departureDate || 'TBD'} to ${formData.returnDate || 'TBD'}\n`
        planText += `💰 Budget: ₹${formData.tripBudget || 'TBD'}\n`
        planText += `👥 Travelers: ${formData.numberOfPeople || 'TBD'}\n\n`

        for (let d = 1; d <= tripDays; d++) {
          planText += `**Day ${d}:**\n  • Explore the local area and main sights.\n  • Try local cuisine and relax in the evening.\n\n`
        }

        planText += '\nNote: No specific attractions were returned by the backend for this destination. This is a fallback suggestion. Try a broader destination or try again later.'

        // Set an empty itinerary (we'll let MapComponent render a destination search map),
        // but still generate a packing list using tripDays and optional weather hints.
        setItinerary([])
        try {
          const packing = generatePackingList(formData, tripDays, fallbackWeather?.description || null)
          setPackingList('• ' + packing)
        } catch (_) {
          setPackingList('')
        }

        setResponse(planText)
        // leave isLoading to be cleared in finally to enforce MIN_LOADING_MS
        return
      }

      // Fetch weather (optional) and enrich attractions, then redistribute to 3 places per day
      let weatherData: any = null
      let finalAttractions: Attraction[] = attractions
      try {
        // In handleSubmit, replace the weather fetch:
        const numDays = attractions.length > 0 
          ? Math.max(...attractions.map(a => a.day)) 
          : 1;
        
        const weatherRes = await fetch("http://localhost:8001/weather-forecast", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            city: formData.destination,
            days: numDays 
          }),
        })

        if (weatherRes.ok) {
          const forecastData = await weatherRes.json()
  
  // Map weather to each day
          finalAttractions = attractions.map(a => {
            const dayIndex = a.day - 1
            const dayForecast = forecastData.forecasts[dayIndex]
    
            return {
              ...a,
              weather: dayForecast?.description || 'Weather unavailable',
              temp: dayForecast?.temperature || null,
            }
          })
        }
      } catch (weatherErr) {
        console.warn("Weather fetch failed, continuing without weather data:", weatherErr)
        finalAttractions = attractions
      }

      // Redistribute attractions into groups of 3 per day
      const perDay = 3
      const total = finalAttractions.length
      const numDays = Math.max(1, Math.ceil(total / perDay))
      const redistributed = finalAttractions.map((a, i) => ({ ...a, day: Math.floor(i / perDay) + 1 }))
      setItinerary(redistributed)

      // Build response text based on redistributed days
      let planText = `**${formData.destination} ${numDays}-Day Suggested Itinerary**\n\n`
      planText += `📅 Trip: ${formData.departureDate || 'TBD'} to ${formData.returnDate || 'TBD'}\n`
      planText += `💰 Budget: ₹${formData.tripBudget || 'TBD'}\n`
      planText += `👥 Travelers: ${formData.numberOfPeople || 'TBD'}\n`
      planText += `✈️ Flight: ${formData.needsFlight ? 'Yes' : 'No'}\n`
      planText += `🚗 Car Rental: ${formData.rentCar ? 'Yes' : 'No'}\n\n`

      const dayGroups: { [key: number]: Attraction[] } = {}
      redistributed.forEach(a => {
        if (!dayGroups[a.day]) dayGroups[a.day] = []
        dayGroups[a.day].push(a)
      })

      Object.keys(dayGroups).sort((a, b) => Number(a) - Number(b)).forEach(day => {
        planText += `**Day ${day}:**\n`
        dayGroups[Number(day)].forEach(a => {
          planText += `  • ${a.name}${a.description ? ` - ${a.description}` : ""}\n`
        })
        planText += '\n'
      })

      // Generate packing list and attach to state
      try {
        const packing = generatePackingList(formData, numDays, weatherData?.description || null)
        setPackingList('• ' + packing)
      } catch (_) {
        setPackingList('')
      }

      setResponse(planText)
    } catch (err: any) {
      console.error("Error:", err)
  
      // Better error message extraction
      let errorMessage = "Failed to create travel plan. Please check your backend is running on http://localhost:8001";
  
      if (err.message) {
        errorMessage = err.message;
      } else if (typeof err === 'string') {
        errorMessage = err;
      } else if (err.detail) {
        errorMessage = err.detail;
      }
  
      setError(errorMessage);
    } finally {
      const elapsed = Date.now() - submitStart
      if (elapsed < MIN_LOADING_MS) {
        await sleep(MIN_LOADING_MS - elapsed)
      }
      setIsLoading(false)
    }
  }


// REPLACE your handleSubmit function with this debugged version
// This goes in your trip/page.tsx around line 300

// Add this function inside your TravelApp component, around line 340 (after handleSubmit)

// REPLACE your handleConfirm function with this fixed version
// This function now fetches the user's email from localStorage or the backend

const handleConfirm = async () => {
  if (!response || !formData.destination) {
    setError("No travel plan to confirm")
    return
  }

  setConfirmLoading(true)
  setError("")
  setConfirmSuccess(null)

  try {
    // Get user data from localStorage
    let userEmail: string | null = null
    let userId: string | null = null
    
    if (typeof window !== 'undefined') {
      userEmail = localStorage.getItem('userEmail')
      userId = localStorage.getItem('userId')
      
      console.log('🔍 From localStorage - Email:', userEmail, 'UserID:', userId)
    }

    // If no userId, try to fetch it from backend using email
    if (!userId && userEmail) {
      try {
        console.log(`📡 Fetching user ID from backend for email: ${userEmail}`)
        const usersRes = await fetch(`${API_BASE}/users`)
        
        if (usersRes.ok) {
          const usersData = await usersRes.json()
          const user = usersData.users?.find((u: any) => u.email === userEmail)
          
          if (user) {
            userId = String(user.id)
            console.log('✅ Found userId:', userId)
            
            // Save it for future use
            if (typeof window !== 'undefined') {
              localStorage.setItem('userId', userId)
            }
          }
        }
      } catch (err) {
        console.error('❌ Could not fetch userId:', err)
      }
    }

    // Validation
    if (!userEmail || userEmail === 'user@example.com') {
      setError('Please sign in with a valid email address to receive your itinerary.')
      setConfirmLoading(false)
      return
    }

    if (!userId) {
      setError('Could not determine user ID. Please try logging out and back in.')
      setConfirmLoading(false)
      return
    }

    // Calculate days
    let days = 3
    try {
      if (formData.departureDate && formData.returnDate) {
        const d1 = new Date(formData.departureDate)
        const d2 = new Date(formData.returnDate)
        if (!isNaN(d1.getTime()) && !isNaN(d2.getTime()) && d2 >= d1) {
          days = Math.max(1, Math.ceil((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)))
        }
      }
    } catch {
      days = 3
    }

    // Prepare the email data
    const emailData = {
      email: userEmail,
      userId: userId,  // IMPORTANT: Now includes valid userId
      destination: formData.destination,
      itinerary: response,
      packingList: packingList || 'No packing list generated',
      departureDate: formData.departureDate,
      returnDate: formData.returnDate,
      budget: formData.tripBudget,
      travelers: formData.numberOfPeople,
    }

    console.log('📧 Sending email request with data:', emailData)

    // Call backend
    const res = await fetch(`${API_BASE}/send-itinerary`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(emailData),
    })

    console.log('📬 Email API response status:', res.status)
    
    const responseText = await res.text()
    console.log('📬 Email API raw response:', responseText)
    
    let result: any = null
    try {
      result = JSON.parse(responseText)
    } catch (e) {
      console.warn('⚠️ Could not parse response as JSON:', responseText)
      result = { message: responseText }
    }

    if (!res.ok) {
      throw new Error(result?.detail || result?.message || `Failed to send email: ${res.status}`)
    }

    console.log('✅ Email sent and trip saved successfully!')
    setConfirmSuccess(userEmail)

    // Dispatch event so ExpenseTracker refreshes
    if (typeof window !== 'undefined') {
      const event = new CustomEvent('tripBudgetUpdated', {
        detail: { totalBudget: parseFloat(formData.tripBudget) || 0 }
      })
      window.dispatchEvent(event)
    }

  } catch (err: any) {
    console.error("❌ Failed to send confirmation:", err)
    setError(err?.message || "Failed to send confirmation email. Please try again.")
  } finally {
    setConfirmLoading(false)
  }
}

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-slate-50">
      <div className="container mx-auto px-4 py-8">
        {/* BACK TO HOME BUTTON */}
        <div className="mb-6">
          <Button
            variant="outline"
            onClick={() => router.push("/home")}
            className="bg-white shadow p-2 rounded-full hover:scale-105 transition"
            title="Go to Home"
          >
            <Home className="text-blue-600 w-5 h-5" />
          </Button>
        </div>
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="relative">
              <Plane className="h-8 w-8 text-blue-600" />
              <Sparkles className="h-4 w-4 text-purple-600 absolute -top-1 -right-1" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI Trip Planner
            </h1>
          </div>
          <p className="text-lg text-gray-600">Plan your next adventure with AI-powered recommendations!</p>
        </div>

        <div className="max-w-4xl mx-auto">
          {!response ? (
            <Card className="shadow-xl">
              <CardContent className="pt-6">
                {error && (
                  <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                    <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-red-600 font-medium">Error</p>
                      <p className="text-sm text-red-600">{error}</p>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <Label htmlFor="destination">Destination</Label>
                    <Input
                      id="destination"
                      value={formData.destination}
                      onChange={e => handleInputChange("destination", e.target.value)}
                      placeholder="Enter destination city or country"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="departureCity">Departure City</Label>
                    <Input
                      id="departureCity"
                      value={formData.departureCity}
                      onChange={e => handleInputChange("departureCity", e.target.value)}
                      placeholder="Enter your city of departure"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="departureDate">Departure Date</Label>
                    <Input
                      id="departureDate"
                      type="date"
                      value={formData.departureDate}
                      onChange={e => handleInputChange("departureDate", e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="returnDate">Return Date</Label>
                    <Input
                      id="returnDate"
                      type="date"
                      value={formData.returnDate}
                      onChange={e => handleInputChange("returnDate", e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="tripBudget">Total Trip Budget (₹)</Label>
                    <Input
                      id="tripBudget"
                      type="number"
                      value={formData.tripBudget}
                      onChange={e => handleInputChange("tripBudget", e.target.value)}
                      placeholder="Enter your total budget in rupees"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="flightBudget">Flight Budget (₹)</Label>
                    <Input
                      id="flightBudget"
                      type="number"
                      value={formData.flightBudget}
                      onChange={e => handleInputChange("flightBudget", e.target.value)}
                      placeholder="Enter your flight budget in rupees"
                    />
                  </div>

                  <div>
                    <Label htmlFor="accommodationBudget">Accommodation Budget Per Night (₹)</Label>
                    <Input
                      id="accommodationBudget"
                      type="number"
                      value={formData.accommodationBudget}
                      onChange={e => handleInputChange("accommodationBudget", e.target.value)}
                      placeholder="Enter your accommodation budget per night"
                    />
                  </div>

                  <div>
                    <Label htmlFor="tripType">Trip Type</Label>
                    <select
                      id="tripType"
                      value={formData.tripType}
                      onChange={e => handleInputChange("tripType", e.target.value)}
                      className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select trip type</option>
                      <option value="relaxation">Relaxation</option>
                      <option value="business">Business</option>
                      <option value="adventure">Adventure</option>
                      <option value="romantic">Romantic</option>
                      <option value="family">Family</option>
                      <option value="solo">Solo</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="numberOfPeople">Number of People</Label>
                    <select
                      id="numberOfPeople"
                      value={formData.numberOfPeople}
                      onChange={e => handleInputChange("numberOfPeople", e.target.value)}
                      className="flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    >
                      <option value="">Select number of people</option>
                      <option value="1">1</option>
                      <option value="2">2</option>
                      <option value="3">3 - 6</option>
                      <option value="4">7 - 10</option>
                      <option value="5">10+</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="dob">Date of Birth</Label>
                    <Input
                      id="dob"
                      type="date"
                      value={formData.dob}
                      onChange={e => handleInputChange("dob", e.target.value)}
                      required
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Label htmlFor="rentCar">Rent a Car?</Label>
                    <Switch
                      id="rentCar"
                      checked={formData.rentCar}
                      onCheckedChange={checked => handleInputChange("rentCar", checked)}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <Label htmlFor="needsFlight">Needs Flight?</Label>
                    <Switch
                      id="needsFlight"
                      checked={formData.needsFlight}
                      onCheckedChange={checked => handleInputChange("needsFlight", checked)}
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                    disabled={isLoading}
                  >
                    {isLoading ? "Planning..." : "Create My Travel Plan"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : (
            <>
              <Card className="shadow-xl">
                <CardHeader className="text-center">
                  <CardTitle className="text-2xl flex items-center justify-center gap-2">
                    <CheckCircle className="h-6 w-6 text-green-600" />
                    Your Travel Plan
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="bg-slate-50 rounded-lg p-6 mb-6 border border-slate-200">
                    <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                      {response}
                    </pre>
                  </div>
                  {packingList && (
                    <div className="bg-white rounded-lg p-4 mb-4 border border-slate-200">
                      <h4 className="font-semibold mb-2">Packing List</h4>
                      <pre className="whitespace-pre-wrap text-sm">{packingList}</pre>
                    </div>
                  )}
                  {/* Popular Places and Things to Do */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    {popularPlaces && (
                      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
                        <h4 className="font-semibold mb-2 text-blue-900 flex items-center gap-2">
                          🏛️ Popular Places
                        </h4>
                        <pre className="whitespace-pre-wrap text-sm text-blue-800">{popularPlaces}</pre>
                      </div>
                    )}
  
                    {thingsToDo && (
                      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
                        <h4 className="font-semibold mb-2 text-purple-900 flex items-center gap-2">
                          🎯 Things To Do
                        </h4>
                        <pre className="whitespace-pre-wrap text-sm text-purple-800">{thingsToDo}</pre>
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => {
                        setResponse("")
                        setItinerary([])
                        setError("")
                        // clear any previous confirm success so user can re-send later
                        setConfirmSuccess(null)
                      }}
                      variant="outline"
                      className="flex-1"
                    >
                      Plan Another Trip
                    </Button>

                    <Button
                      onClick={handleConfirm}
                      className="flex-1 bg-green-600 text-white hover:bg-green-700 transition-none"
                      disabled={confirmLoading || !response || !!confirmSuccess}
                    >
                      {confirmButtonText}
                    </Button>
                  </div>
                  {confirmSuccess && (
                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-green-700">Plan sent</p>
                        <p className="text-sm text-green-700">We've sent the itinerary to {confirmSuccess}.</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Map with OpenStreetMap */}
              {itinerary.length > 0 && (
                <div className="mt-10">
                  <MapComponent itinerary={itinerary} destination={formData.destination} />
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

