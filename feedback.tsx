"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Home } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8001";

interface Feedback {
  message: string;
  user_name?: string;
}

export default function FeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchFeedbacks = async () => {
      try {
  setLoading(true);
  const res = await fetch(`${API_BASE}/feedbacks`);
        if (!res.ok) {
          throw new Error(`HTTP error! Status: ${res.status}`);
        }
        const data = await res.json();
        setFeedbacks(data);
        setError(null);
      } catch (err) {
        console.error("Fetch failed:", err);
        setError("Failed to load feedbacks. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchFeedbacks();
  }, []);

  const submitFeedback = async () => {
    if (!message.trim()) return;

    try {
  const res = await fetch(`${API_BASE}/feedbacks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });

      if (!res.ok) {
        throw new Error("Failed to submit feedback");
      }

      setMessage("");

      // Refresh feedbacks after posting
  const refreshRes = await fetch(`${API_BASE}/feedbacks`);
      const data: Feedback[] = await refreshRes.json();
      setFeedbacks(data);
    } catch (err) {
      console.error("Submit failed:", err);
      setError("Failed to submit feedback. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 p-8 relative">
      {/* Navigation Buttons */}
      <div className="absolute top-4 left-4 flex gap-3">
        <button
          onClick={() => router.push("/home")}
          className="bg-white shadow p-2 rounded-full hover:scale-105 transition"
          title="Go to Home"
        >
          <Home className="text-emerald-600 w-5 h-5" />
        </button>
      </div>

      <h1 className="text-3xl font-bold text-emerald-700 mb-6 text-center">
        💬 Community Feedback
      </h1>

      {error && (
        <div className="max-w-xl mx-auto bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <div className="max-w-xl mx-auto bg-white shadow-md p-6 rounded-xl mb-8">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share your thoughts..."
          className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-500"
          rows={4}
        />
        <button
          onClick={submitFeedback}
          className="mt-3 w-full bg-emerald-600 text-white py-2 rounded-md hover:bg-emerald-700 transition disabled:opacity-50"
          disabled={!message.trim()}
        >
          Post Feedback
        </button>
      </div>

      <div className="max-w-xl mx-auto space-y-4">
        {loading ? (
          <p className="text-center text-gray-500">Loading feedbacks...</p>
        ) : feedbacks.length === 0 ? (
          <p className="text-center text-gray-500">No feedbacks yet. Be the first to share!</p>
        ) : (
          feedbacks.map((f, i) => (
            <div key={i} className="bg-white p-4 rounded-lg shadow">
              <p className="text-gray-700">{f.message}</p>
              <span className="text-sm text-gray-400">
                — {f.user_name || "Anonymous"}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

