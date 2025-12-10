"use client";

import React, { useState, useEffect } from "react";
const API_BASE = typeof window !== 'undefined' && (window as any).NEXT_PUBLIC_API_URL 
  ? (window as any).NEXT_PUBLIC_API_URL 
  : "http://localhost:8001";

interface Expense {
  id: number;
  category: string;
  amount: number;
  date: string;
}

export default function ExpenseTracker() {
  const [totalBudget, setTotalBudget] = useState<number>(0);
  const [dailyExpenses, setDailyExpenses] = useState<Expense[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [budgetSource, setBudgetSource] = useState<string>("");

  const categories = [
    { name: "Food & Dining", icon: "🍽️", color: "text-orange-500", bgColor: "bg-orange-50" },
    { name: "Accommodation", icon: "🛏️", color: "text-blue-500", bgColor: "bg-blue-50" },
    { name: "Transportation", icon: "🚗", color: "text-green-500", bgColor: "bg-green-50" },
    { name: "Attractions", icon: "📸", color: "text-indigo-500", bgColor: "bg-indigo-50" },
    { name: "Shopping", icon: "🛍️", color: "text-pink-500", bgColor: "bg-pink-50" },
    { name: "Emergency", icon: "⚠️", color: "text-red-500", bgColor: "bg-red-50" },
  ];

  const totalSpent = dailyExpenses.reduce((sum, exp) => sum + exp.amount, 0);
  const remainingBudget = totalBudget - totalSpent;
  const percentageUsed = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;

  // Fetch budget from backend
  // Add this state at the top with other useState declarations
const [currentTrip, setCurrentTrip] = useState<any>(null);

// Replace your fetchConfirmedBudget function with this:
const fetchConfirmedBudget = async (showRefreshIndicator = false) => {
  if (showRefreshIndicator) setRefreshing(true);

  try {
    const storedEmail = typeof window !== "undefined" 
      ? localStorage.getItem("userEmail") 
      : null;

    if (!storedEmail) {
      console.log("❌ No stored email found in localStorage.");
      return null;
    }

    console.log(`📡 Fetching confirmed trip for email: ${storedEmail}`);

    // Step 1: Fetch confirmed trip using EMAIL
    const tripRes = await fetch(`${API_BASE}/confirmed-trip?email=${encodeURIComponent(storedEmail)}`);

    if (!tripRes.ok) {
      console.log(`❌ No confirmed trip found for email ${storedEmail}`);
      return null;
    }

    const tripJson = await tripRes.json();
    console.log("✅ Full trip response:", tripJson);

    // Save trip to state
    setCurrentTrip(tripJson);

    // Extract budget
    if (tripJson && tripJson.total_budget !== undefined && tripJson.total_budget !== null) {
      const budget = Number(tripJson.total_budget);
      console.log(`💰 Parsed budget: ${budget}`);

      if (!isNaN(budget) && budget > 0) {
        setTotalBudget(budget);
        setBudgetSource("backend");

        if (typeof window !== "undefined") {
          localStorage.setItem("tripBudget", String(budget));
          console.log(`💾 localStorage updated with tripBudget = ${budget}`);
        }
      }
    }

    // Step 2: Fetch expenses using trip.id
    if (tripJson.id) {
      console.log(`📊 Fetching expenses for trip ID: ${tripJson.id}`);
      
      const expenseRes = await fetch(`${API_BASE}/expenses/${tripJson.id}`);
      
      if (expenseRes.ok) {
        const expenseData = await expenseRes.json();
        console.log("✅ Expenses data:", expenseData);
        
        // Update expenses in state
        if (expenseData.expenses && Array.isArray(expenseData.expenses)) {
          setDailyExpenses(expenseData.expenses);
          console.log(`✅ Loaded ${expenseData.expenses.length} expenses from backend`);
        }
      } else {
        console.log("⚠️ No expenses found for this trip yet");
      }
    }

    return tripJson;

  } catch (e) {
    console.error("❌ Error fetching confirmed budget:", e);
    return null;

  } finally {
    if (showRefreshIndicator) setRefreshing(false);
  }
};
  // Manual refresh handler
  const handleRefresh = async () => {
    await fetchConfirmedBudget(true);
  };

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load expenses from localStorage
        const savedExpenses = localStorage.getItem("expenses");
        if (savedExpenses) {
          setDailyExpenses(JSON.parse(savedExpenses));
        }

        // Try to fetch budget from backend first
        const backendBudget = await fetchConfirmedBudget(false);
        
        // If backend didn't provide budget, fallback to localStorage
        if (!backendBudget) {
          const savedBudget = localStorage.getItem("tripBudget");
          if (savedBudget) {
            const budget = parseFloat(savedBudget);
            if (!isNaN(budget) && budget > 0) {
              console.log(`✅ Budget loaded from localStorage: ₹${budget}`);
              setTotalBudget(budget);
              setBudgetSource("localStorage");
            }
          }
        }
      } catch (error) {
        console.error("Error loading data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Listen for tripBudgetUpdated events from chat planner
  useEffect(() => {
    const handler = (e: any) => {
      try {
        const detail = e?.detail;
        console.log("📢 Received tripBudgetUpdated event:", detail);
        if (detail && detail.totalBudget !== undefined && detail.totalBudget !== null) {
          const budget = Number(detail.totalBudget || 0);
          if (!isNaN(budget) && budget > 0) {
            console.log(`✅ Budget updated via event to: ₹${budget}`);
            setTotalBudget(budget);
            setBudgetSource("event");
            if (typeof window !== 'undefined') {
              localStorage.setItem('tripBudget', String(budget));
            }
          }
        }
      } catch (err) {
        console.error("Error handling budget update:", err);
      }
    };
    
    window.addEventListener('tripBudgetUpdated', handler as EventListener);
    return () => window.removeEventListener('tripBudgetUpdated', handler as EventListener);
  }, []);

  // Auto-refresh budget every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      fetchConfirmedBudget(false);
    }, 5000);
    
    return () => clearInterval(interval);
  }, []);

  // Save expenses to localStorage
  useEffect(() => {
    if (!loading) {
      localStorage.setItem("expenses", JSON.stringify(dailyExpenses));
    }
  }, [dailyExpenses, loading]);

  // Add expense to backend
const addExpenseToBackend = async (expense: Expense) => {
  if (!currentTrip?.id) {
    console.warn('No trip ID available, saving to localStorage only');
    return;
  }

  try {
    const response = await fetch(`${API_BASE}/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trip_id: currentTrip.id,
        category: expense.category,
        amount: expense.amount,
        description: expense.category,
        date: new Date().toISOString().split('T')[0]
      })
    });

    if (response.ok) {
      console.log('✅ Expense saved to backend');
    }
  } catch (error) {
    console.error('❌ Failed to save expense to backend:', error);
  }
};

// Update your addExpense function:
const addExpense = async () => {
  if (!selectedCategory || !amount) return;

  const newExpense: Expense = {
    id: Date.now(),
    category: selectedCategory,
    amount: parseFloat(amount),
    date: new Date().toLocaleDateString(),
  };

  setDailyExpenses((prev) => [...prev, newExpense]);
  
  // Save to backend
  await addExpenseToBackend(newExpense);
  
  setAmount("");
  setSelectedCategory(null);
};

  // Delete Expense
  // Delete Expense
  const deleteExpense = async (id: number) => {
    try {
      // Optimistically update UI
      setDailyExpenses((prev) => prev.filter((exp) => exp.id !== id));
      
      // Delete from backend
      const response = await fetch(`${API_BASE}/expenses/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        console.error('Failed to delete expense from backend');
        // Refetch to restore correct state
        if (currentTrip?.id) {
          const expenseRes = await fetch(`${API_BASE}/expenses/${currentTrip.id}`);
          if (expenseRes.ok) {
            const data = await expenseRes.json();
            setDailyExpenses(data.expenses || []);
          }
        }
      } else {
        console.log('✅ Expense deleted from backend');
      }
    } catch (error) {
      console.error('❌ Error deleting expense:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600 text-xl">Loading your trip budget...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-green-50 to-teal-100 p-8 relative text-gray-800">
      {/* Navigation */}
      <div className="absolute top-4 left-4 flex gap-3">
        <button
          onClick={() => window.location.href = "/home"}
          className="bg-white shadow p-3 rounded-lg hover:scale-105 transition flex items-center justify-center"
          title="Go to Home"
        >
          <svg 
            width="24" 
            height="24" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            className="text-green-600"
          >
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
        </button>
        
        {/* Refresh Button */}
        <button
          onClick={handleRefresh}
          disabled={refreshing}
          className="bg-white shadow p-3 rounded-lg hover:scale-105 transition flex items-center justify-center disabled:opacity-50"
          title="Refresh Budget"
        >
          <svg 
            width="24" 
            height="24" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            className={`text-green-600 ${refreshing ? 'animate-spin' : ''}`}
          >
            <polyline points="23 4 23 10 17 10"></polyline>
            <polyline points="1 20 1 14 7 14"></polyline>
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"></path>
          </svg>
        </button>
      </div>

      {/* Title */}
      <h1 className="text-3xl font-extrabold text-center mb-2 text-green-700 mt-10">
        💰 Smart Travel Expense Tracker
      </h1>
      
      {/* Budget Source Indicator */}
      {budgetSource && (
        <p className="text-center text-sm text-gray-500 mb-6">
          Budget loaded from: <span className="font-semibold text-green-600">{budgetSource}</span>
        </p>
      )}

      {/* No Budget Warning */}
      {totalBudget === 0 && (
        <div className="max-w-2xl mx-auto mb-8 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
          <div className="flex items-start">
            <span className="text-2xl mr-3">⚠️</span>
            <div>
              <p className="font-semibold text-yellow-800">No budget found</p>
              <p className="text-sm text-yellow-700">
                Please confirm your trip in the Trip Planner first, or click the refresh button to sync your budget.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Budget Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-10 mt-8">
        <div className="bg-white p-5 rounded-2xl shadow-md border border-green-100 text-center">
          <p className="text-gray-500 text-sm mb-1">Total Budget</p>
          <p className="text-2xl font-bold text-green-700">
            ₹{totalBudget.toLocaleString()}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-md border border-green-100 text-center">
          <p className="text-gray-500 text-sm mb-1">Spent</p>
          <p className="text-2xl font-bold text-red-500">
            ₹{totalSpent.toLocaleString()}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-md border border-green-100 text-center">
          <p className="text-gray-500 text-sm mb-1">Remaining</p>
          <p className={`text-2xl font-bold ${remainingBudget >= 0 ? 'text-green-500' : 'text-red-500'}`}>
            ₹{remainingBudget.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-3 mb-8">
        <div
          className={`h-3 rounded-full transition-all ${
            percentageUsed > 100 ? 'bg-red-500' : 'bg-gradient-to-r from-green-400 to-emerald-600'
          }`}
          style={{ width: `${Math.min(percentageUsed, 100)}%` }}
        ></div>
      </div>

      {/* Category Buttons */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3 mb-8 max-w-2xl mx-auto">
        {categories.map((cat) => (
          <button
            key={cat.name}
            onClick={() =>
              setSelectedCategory(
                selectedCategory === cat.name ? null : cat.name
              )
            }
            className={`flex flex-col items-center justify-center p-3 rounded-lg border-2 transition shadow-sm ${
              selectedCategory === cat.name
                ? `border-green-500 ${cat.bgColor}`
                : "border-gray-200 bg-white hover:border-green-300"
            }`}
          >
            <span className="text-2xl mb-1">{cat.icon}</span>
            <span className={`text-xs font-semibold text-center leading-tight ${cat.color}`}>
              {cat.name.split(" ")[0]}
            </span>
          </button>
        ))}
      </div>

      {/* Amount Input */}
      {selectedCategory && (
        <div className="bg-white shadow-md rounded-2xl p-5 mb-10 border border-green-100 max-w-2xl mx-auto">
          <h2 className="text-lg font-semibold text-center text-green-700 mb-4">
            Add Expense for {selectedCategory}
          </h2>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              className="border border-gray-300 rounded-lg p-2 w-full sm:w-1/2 focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            <button
              onClick={addExpense}
              className="flex items-center gap-2 bg-green-600 text-white px-5 py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
              disabled={!amount}
            >
              <span>➕</span> Save
            </button>
          </div>
        </div>
      )}

      {/* Expense List */}
      <div className="space-y-3 max-w-2xl mx-auto">
        {dailyExpenses.length === 0 ? (
          <p className="text-center text-gray-500">
            No expenses yet — click a category to begin tracking.
          </p>
        ) : (
          dailyExpenses.map((exp) => (
            <div
              key={exp.id}
              className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition"
            >
              <div>
                <p className="font-semibold text-gray-800">{exp.category}</p>
                <p className="text-xs text-gray-500">{exp.date}</p>
              </div>
              <div className="flex items-center gap-3">
                <p className="text-base font-bold text-green-700">
                  ₹{exp.amount.toLocaleString()}
                </p>
                <button
                  onClick={() => deleteExpense(exp.id)}
                  className="text-red-500 hover:text-red-700 transition text-xl"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}