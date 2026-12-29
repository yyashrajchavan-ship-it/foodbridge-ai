import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { loginUser } from "../services/authService";
import api from "../services/api";
import {
  Building2,
  HeartHandshake,
  Bike,
  User,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

export default function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeQuickRole, setActiveQuickRole] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const executeLogin = async (loginEmail, loginPassword, roleKey = null) => {
    setLoading(true);
    setActiveQuickRole(roleKey);
    setErrorMessage("");

    try {
      const response = await loginUser({
        email: loginEmail,
        password: loginPassword,
      });

      // Clear old profile & token
      localStorage.removeItem("profile");
      localStorage.setItem("token", response.access_token);
      localStorage.setItem("user", JSON.stringify(response.user));

      if (response.business) {
        localStorage.setItem("profile", JSON.stringify(response.business));
      }
      if (response.ngo) {
        localStorage.setItem("profile", JSON.stringify(response.ngo));
      }
      if (response.individual) {
        localStorage.setItem("profile", JSON.stringify(response.individual));
      }
      if (response.volunteer) {
        localStorage.setItem("profile", JSON.stringify(response.volunteer));
      }

      const role = response.user.role?.toLowerCase();
      if (role === "business") {
        navigate("/dashboard/business");
      } else if (role === "ngo") {
        navigate("/dashboard/ngo");
      } else if (role === "individual") {
        navigate("/dashboard/individual");
      } else if (role === "volunteer") {
        navigate("/dashboard/volunteer");
      } else if (role === "admin") {
        navigate("/dashboard/admin");
      }
    } catch (err) {
      if (!navigator.onLine || err.message === "Network Error" || err.code === "ERR_NETWORK") {
        setErrorMessage(
          "⚠️ You are currently offline. Please connect to the internet to log in to your account."
        );
      } else {
        setErrorMessage(err.response?.data?.detail || err.message || "Login Failed. Please check credentials.");
      }
    } finally {
      setLoading(false);
      setActiveQuickRole(null);
    }
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    executeLogin(email, password);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 flex items-center justify-center px-4 py-8">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-gray-100 overflow-hidden grid grid-cols-1 ">
        {/* Left Column: Traditional Login Form */}
        <div className=" p-8 lg:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-6">
              <span className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center font-black text-xl shadow-md">
                F
              </span>
              <div>
                <span className="font-extrabold text-xl tracking-tight text-gray-900">
                  FoodBridge <span className="text-emerald-600">AI</span>
                </span>
                <span className="block text-[10px] uppercase tracking-wider font-semibold text-gray-400">
                  Redistribution Network
                </span>
              </div>
            </div>

            <h1 className="text-2xl lg:text-3xl font-extrabold text-gray-900 mb-2">
              Welcome Back
            </h1>
            <p className="text-gray-500 mb-6 text-sm">
              Log in to your account.
            </p>

            {errorMessage && (
              <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold rounded-2xl leading-relaxed shadow-sm">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none transition"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-gray-700">
                    Password *
                  </label>
                </div>
                <input
                  type="password"
                  placeholder="Enter your password"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none transition"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 rounded-xl font-bold transition shadow-lg shadow-emerald-600/20 text-sm disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading && !activeQuickRole ? (
                  <span>Logging in...</span>
                ) : (
                  <>
                    <span>Sign In to Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-100 text-center text-xs text-gray-500">
            Don't have an account yet?{" "}
            <Link
              to="/select-account"
              className="text-emerald-600 font-bold hover:underline"
            >
              Create New Account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
