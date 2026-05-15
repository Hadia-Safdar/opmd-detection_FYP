import { HashRouter as Router, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import api from "./services/api";

import Layout from "./components/layout/Layout";

import Index from "./pages";
import Dashboard from "./pages/Dashboard";
import Diagnose from "./pages/Diagnose";
import Prevention from "./pages/Prevention";
import Assistant from "./pages/Assistant";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  useEffect(() => {
    // Check if user session exists on app load
    if (api.isAuthenticated()) {
      console.log("✅ User session restored");
    } else {
      console.log("ℹ️ No active session");
    }
  }, []);

  return (
    <Router>
      <Routes>
        {/* Public Routes - No Layout */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Routes with Layout */}
        <Route element={<Layout />}>
          <Route path="/" element={<Index />} />
          <Route path="/prevention" element={<Prevention />} />
          
          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/diagnose"
            element={
              <ProtectedRoute>
                <Diagnose />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assistant"
            element={
              <ProtectedRoute>
                <Assistant />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;