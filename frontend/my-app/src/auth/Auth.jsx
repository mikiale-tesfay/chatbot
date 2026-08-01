import { useState } from "react";
import { MessageSquare, User, Mail, Lock, Image as ImageIcon, ArrowRight } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { API } from "../api/Axios";
import { useNavigate } from "react-router-dom";

export default function AuthPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    profile_pic: "",
    role: "user",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // For a real backend, you'd upload this file via FormData or convert to Base64
      setFormData({ ...formData, profile_pic: file.name });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Exact payload structured for your backend
    const payload = isLogin ? { email: formData.email, password: formData.password } : formData;
    const URL = isLogin ? "/users/login" : "/users/register";

    try {
      const res = await API.post(`${URL}`, payload);
      login(res.data);
      setError(null);
      navigate("/");
    } catch (err) {
      console.error("AUTH ERR: ", err.response.data.message);
      setError(err.response.data.message);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900">
      {/* LEFT SIDE: ENGAGING ANIMATED BANNER (Hidden on mobile) */}
      <div className="relative hidden w-1/2 flex-col justify-between bg-linear-to-tr from-blue-600 via-indigo-600 to-purple-700 p-12 text-white lg:flex overflow-hidden">
        {/* Decorative background blur shapes */}
        <div className="absolute -top-20 -left-20 h-64 w-64 rounded-full bg-white/10 blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-20 right-0 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl"></div>

        {/* Logo Section */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md">
            <MessageSquare className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">ChatPulse</span>
        </div>

        {/* Center Mockup & Animation Section */}
        <div className="relative my-auto flex flex-col items-center z-10">
          {/* Animated floating chat bubble mockup */}
          <div className="w-full max-w-sm space-y-4 rounded-2xl bg-white/10 p-6 backdrop-blur-md border border-white/10 shadow-2xl transition-all hover:scale-[1.02]">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-green-400 border-2 border-white animate-bounce"></div>
              <div className="space-y-1 flex-1">
                <div className="h-3 w-24 rounded bg-white/30"></div>
                <div className="h-2 w-16 rounded bg-white/20"></div>
              </div>
            </div>
            <div className="space-y-2 pt-2">
              <div className="rounded-lg bg-white/20 p-3 text-sm border-l-4 border-blue-400">
                🚀 Welcome! Real-time workspace communication starts here.
              </div>
              <div className="rounded-lg bg-white/10 p-3 text-sm text-right self-end max-w-[85%] ml-auto">Let's get sync'd! 🙌</div>
            </div>
          </div>

          <div className="mt-8 text-center max-w-md">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{isLogin ? "Welcome Back!" : "Connect instantly with your team."}</h1>
            <p className="mt-3 text-indigo-100/80">
              {isLogin
                ? "Sign in to pick up right where you left your conversations."
                : "Create a free account and experience fast, structured, enterprise-grade chatting."}
            </p>
          </div>
        </div>

        {/* Footer info */}
        <p className="text-xs text-indigo-200/60 relative z-10">© 2026 ChatPulse Inc. All rights reserved.</p>
      </div>

      {/* RIGHT SIDE: THE AUTH FORM CONTAINER */}
      <div className="flex w-full flex-col justify-center px-6 py-12 lg:w-1/2 sm:px-12 lg:px-20 bg-white">
        <div className="mx-auto w-full max-w-md">
          {/* Mobile Header (Only shows when left side hidden) */}
          <div className="flex items-center gap-2 lg:hidden mb-8">
            <MessageSquare className="h-7 w-7 text-blue-600" />
            <span className="text-lg font-bold">ChatPulse</span>
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-gray-900">{isLogin ? "Sign in to account" : "Create your account"}</h2>
          <p className="mt-2 text-sm text-gray-500">
            {isLogin ? "Don't have an account?" : "Already registered?"}{" "}
            <button onClick={() => setIsLogin(!isLogin)} className="font-semibold text-blue-600 hover:text-blue-500 cursor-pointer transition-colors">
              {isLogin ? "Sign up here" : "Log in here"}
            </button>
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {/* NAME FIELD (Register only) */}
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                <div className="relative mt-1.5 rounded-md shadow-sm">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    name="name"
                    id="name"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="block w-full border border-blue-300 py-2.5 pl-10 pr-3 text-gray-900 placeholder-gray-400 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800 text-sm"
                    placeholder="John Doe"
                  />
                </div>
              </div>
            )}

            {/* EMAIL FIELD */}
            <div>
              <label className="block text-sm font-medium text-gray-700">Email address</label>
              <div className="relative mt-1.5 rounded-md shadow-sm">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type=""
                  name="email"
                  id="name"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="block w-full border bg-white border-blue-300 py-2.5 pl-10 pr-3 text-gray-900 placeholder-gray-400 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800 text-sm"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            {/* PASSWORD FIELD */}
            <div>
              <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-gray-700">Password</label>
                {isLogin && (
                  <a href="#" className="text-xs font-semibold text-blue-600 hover:text-blue-500">
                    Forgot password?
                  </a>
                )}
              </div>
              <div className="relative mt-1.5 rounded-md shadow-sm">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  name="password"
                  id="name"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="block w-full border border-blue-300 py-2.5 pl-10 pr-3 text-gray-900 placeholder-gray-400 focus:border-blue-800 focus:outline-none focus:ring-1 focus:ring-blue-800 text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* PROFILE PICTURE FIELD (Register only - Optional) */}
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Profile Picture <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <div className="mt-1.5 flex items-center justify-center rounded-xl border border-dashed border-gray-300 px-6 py-4 bg-gray-50/50 hover:bg-gray-50 transition-colors cursor-pointer relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="space-y-1 text-center">
                    <ImageIcon className="mx-auto h-6 w-6 text-gray-400" />
                    <div className="flex text-xs text-gray-600">
                      <span className="font-semibold text-blue-600">{formData.profile_pic ? formData.profile_pic : "Upload a file"}</span>
                    </div>
                    {!formData.profile_pic && <p className="text-[11px] text-gray-400">PNG, JPG up to 5MB</p>}
                  </div>
                </div>
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 py-3 px-4 text-sm font-semibold text-white shadow-sm hover:from-blue-500 hover:to-indigo-500 focus-visible:outline  focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer transition-all duration-200 mt-2 hover:shadow-md"
            >
              {isLogin ? "Sign In" : "Register Account"}
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="text-center text-sm text-red-600 mt-2 border p-5">
              <p>{error}</p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
