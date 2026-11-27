
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../../services/api";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      // Backend login API
      const response = await API.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password,
      });

      const data = response.data;

      if (!data.token) {
        setError(data.message || "Login failed. Please try again.");
        return;
      }

      // Only admin can access this dashboard
      if (data.user?.role !== "admin") {
        setError("Access denied. Admin account required.");
        return;
      }

      // Save authentication details
      localStorage.setItem("admin_token", data.token);

      localStorage.setItem(
        "admin_user",
        JSON.stringify(data.user)
      );

      // Redirect to dashboard
      navigate("/dashboard", { replace: true });

    } catch (err) {
      console.error("Admin Login Error:", err);

      if (err.response?.status === 401) {
        setError("Invalid email or password.");
      } else if (err.response?.status === 404) {
        setError("Login API not found. Please check backend routes.");
      } else if (err.response?.status >= 500) {
        setError("Server error. Please try again later.");
      } else {
        setError(
          err.response?.data?.message ||
          "Unable to login. Please check your connection."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-slate-950 px-4 py-10">

      {/* Background Video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
      >
        <source src="/videos/login-bg.mp4" type="video/mp4" />
      </video>

      {/* Video Overlay */}
      <div className="absolute inset-0 bg-slate-950/80" />

      <div className="absolute inset-0 bg-gradient-to-br from-blue-950/80 via-transparent to-black/90" />

      {/* Decorative Effects */}
      <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-blue-500/20 blur-[120px]" />

      <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-cyan-400/20 blur-[120px]" />

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-md">

        {/* Login Card */}
        <div className="rounded-3xl border border-white/20 bg-white/10 p-7 shadow-2xl backdrop-blur-2xl sm:p-9">

          {/* Logo and Heading */}
          <div className="mb-8 text-center">

            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 shadow-xl shadow-blue-600/30">

              <svg
                className="h-8 w-8 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 15v2m-6 5h12a2 2 0 002-2v-7a2 2 0 00-2-2H6a2 2 0 00-2 2v7a2 2 0 002 2zm10-11V7a4 4 0 00-8 0v4h8z"
                />
              </svg>

            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white">
              Welcome Back
            </h1>

            <p className="mt-3 text-sm leading-6 text-blue-100/80">
              Sign in to access your Life Changers Club admin dashboard.
            </p>

          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-5 flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-500/15 p-4 text-sm text-red-100">

              <svg
                className="mt-0.5 h-5 w-5 shrink-0 text-red-300"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v4m0 4h.01M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"
                />
              </svg>

              <span>{error}</span>

            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">

            {/* Email */}
            <div>

              <label className="mb-2 block text-sm font-semibold text-white">
                Email Address
              </label>

              <div className="relative">

                <span className="absolute inset-y-0 left-4 flex items-center text-blue-200">

                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M3 6l9 7 9-7M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                    />
                  </svg>

                </span>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your admin email"
                  autoComplete="username"
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-white/20 bg-white/10 py-3.5 pl-12 pr-4 text-white outline-none transition placeholder:text-blue-100/50 focus:border-blue-400 focus:bg-white/15 focus:ring-2 focus:ring-blue-400/30 disabled:opacity-60"
                />

              </div>

            </div>

            {/* Password */}
            <div>

              <label className="mb-2 block text-sm font-semibold text-white">
                Password
              </label>

              <div className="relative">

                <span className="absolute inset-y-0 left-4 flex items-center text-blue-200">

                  <svg
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M12 15v2m-6 5h12a2 2 0 002-2v-7a2 2 0 00-2-2H6a2 2 0 00-2 2v7a2 2 0 002 2zm10-11V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>

                </span>

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-white/20 bg-white/10 py-3.5 pl-12 pr-12 text-white outline-none transition placeholder:text-blue-100/50 focus:border-blue-400 focus:bg-white/15 focus:ring-2 focus:ring-blue-400/30 disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-4 flex items-center text-blue-200 transition hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >

                  {showPassword ? (

                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5 0 8.5 5 8.5 7a8.7 8.7 0 01-2.1 3.1M6.2 6.2C3.9 7.7 2.5 10 2.5 12c0 2 3.5 7 9.5 7 1.3 0 2.5-.3 3.5-.8"
                      />
                    </svg>

                  ) : (

                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M2.5 12s3.5-7 9.5-7 9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7z"
                      />
                      <circle cx="12" cy="12" r="3" />
                    </svg>

                  )}

                </button>

              </div>

            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 py-3.5 font-bold text-white shadow-lg shadow-blue-600/30 transition duration-300 hover:-translate-y-0.5 hover:from-blue-500 hover:to-cyan-400 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >

              {loading ? (

                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Signing In...
                </>

              ) : (

                <>
                  Sign In to Dashboard

                  <span className="transition group-hover:translate-x-1">
                    →
                  </span>
                </>

              )}

            </button>

          </form>

          {/* Security Information */}
          <div className="mt-7 border-t border-white/15 pt-5 text-center">

            <div className="mb-2 flex items-center justify-center gap-2 text-xs font-semibold text-emerald-300">

              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>

              Secure Admin Authentication

            </div>

            <p className="text-xs text-blue-100/60">
              Authorized Personnel Only
            </p>

          </div>

        </div>

        {/* Footer */}
        <p className="mt-7 text-center text-xs text-white/60">
          © {new Date().getFullYear()} Life Changers Club.
          All rights reserved.
        </p>

      </div>

    </div>
  );
};

export default Login;
