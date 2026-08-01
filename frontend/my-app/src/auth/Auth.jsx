import { useState } from "react";
import { MessageSquare, User, Mail, Lock, Image as ImageIcon, ArrowRight, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { API } from "../api/Axios";
import { useNavigate } from "react-router-dom";

export default function AuthPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    profile_pic: "",
    role: "user",
  });
  const [touched, setTouched] = useState({
    email: false,
    password: false,
    name: false,
  });
  const [passwordVisible, setPasswordVisible] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    // Clear error when user starts typing
    if (error) setError(null);
  };

  const handleBlur = (e) => {
    setTouched({ ...touched, [e.target.name]: true });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        setError("Profile picture must be less than 5MB");
        return;
      }
      // Validate file type
      const allowedTypes = ["image/png", "image/jpeg", "image/jpg", "image/webp"];
      if (!allowedTypes.includes(file.type)) {
        setError("Please upload a PNG, JPG, or WebP image");
        return;
      }
      setFormData({ ...formData, profile_pic: file.name });
    }
  };

  // Validation functions
  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const validatePassword = (password) => {
    return password.length >= 4;
  };

  const validateName = (name) => {
    return name.trim().length >= 2;
  };

  const getFieldError = (field) => {
    if (!touched[field]) return null;

    switch (field) {
      case "email":
        if (!formData.email) return "Email is required";
        if (!validateEmail(formData.email)) return "Please enter a valid email address";
        return null;
      case "password":
        if (!formData.password) return "Password is required";
        if (!validatePassword(formData.password)) return "Password must be at least 6 characters";
        return null;
      case "name":
        if (!formData.name) return "Name is required";
        if (!validateName(formData.name)) return "Name must be at least 2 characters";
        return null;
      default:
        return null;
    }
  };

  const isFormValid = () => {
    if (isLogin) {
      return validateEmail(formData.email) && validatePassword(formData.password);
    } else {
      return validateName(formData.name) && validateEmail(formData.email) && validatePassword(formData.password);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Mark all fields as touched for validation
    setTouched({
      email: true,
      password: true,
      name: true,
    });

    // Validate all fields
    if (!isFormValid()) {
      setError("Please fix all validation errors");
      return;
    }

    setIsLoading(true);
    setError(null);

    const payload = isLogin ? { email: formData.email.trim(), password: formData.password } : { ...formData, email: formData.email.trim() };

    const URL = isLogin ? "/users/login" : "/users/register";

    try {
      const res = await API.post(URL, payload);
      login(res.data);
      setError(null);
      navigate("/");
    } catch (err) {
      console.error("AUTH ERR:", err);
      const errorMessage = err.response?.data?.message || "Authentication failed. Please try again.";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsLogin(!isLogin);
    setError(null);
    setTouched({ email: false, password: false, name: false });
    setFormData({ ...formData, name: "", password: "", email: "" });
  };

  // Input field helper with consistent styling
  const renderInput = ({ label, name, type = "text", placeholder, icon: Icon, required = true, rightElement = null }) => {
    const error = getFieldError(name);
    const hasError = error && touched[name];
    const value = formData[name];

    return (
      <div>
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium text-gray-700">
            {label}
            {required && <span className="text-red-500 ml-1">*</span>}
          </label>
          {rightElement}
        </div>
        <div className="relative mt-1.5">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Icon className={`h-5 w-5 ${hasError ? "text-red-400" : "text-gray-400"}`} />
          </div>
          <input
            type={type === "password" && passwordVisible ? "text" : type}
            name={name}
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            disabled={isLoading}
            className={`block w-full py-2.5 pl-10 pr-3 text-gray-900 placeholder-gray-400 
              ${hasError ? "border-red-300 focus:border-red-500 focus:ring-red-500" : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"}
              border rounded-lg bg-white focus:outline-none focus:ring-2 
              disabled:opacity-60 disabled:cursor-not-allowed
              transition-colors duration-200 text-sm`}
            placeholder={placeholder}
            required={required}
          />
          {hasError && (
            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
              <AlertCircle className="h-5 w-5 text-red-500" />
            </div>
          )}
        </div>
        {hasError && (
          <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
            <AlertCircle size={12} />
            {error}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-900">
      {/* LEFT SIDE: ENGAGING ANIMATED BANNER */}
      <div className="relative hidden w-1/2 flex-col justify-between bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-12 text-white lg:flex overflow-hidden">
        <div className="absolute -top-20 -left-20 h-64 w-64 rounded-full bg-white/10 blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-20 right-0 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl"></div>

        <div className="flex items-center gap-3 relative z-10">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md">
            <MessageSquare className="h-6 w-6 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">ChatPulse</span>
        </div>

        <div className="relative my-auto flex flex-col items-center z-10">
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

        <p className="text-xs text-indigo-200/60 relative z-10">© 2026 ChatPulse Inc. All rights reserved.</p>
      </div>

      {/* RIGHT SIDE: THE AUTH FORM CONTAINER */}
      <div className="flex w-full flex-col justify-center px-6 py-12 lg:w-1/2 sm:px-12 lg:px-20 bg-white">
        <div className="mx-auto w-full max-w-md">
          <div className="flex items-center gap-2 lg:hidden mb-8">
            <MessageSquare className="h-7 w-7 text-blue-600" />
            <span className="text-lg font-bold">ChatPulse</span>
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-gray-900">{isLogin ? "Sign in to account" : "Create your account"}</h2>
          <p className="mt-2 text-sm text-gray-500">
            {isLogin ? "Don't have an account?" : "Already registered?"}{" "}
            <button
              type="button"
              onClick={toggleMode}
              disabled={isLoading}
              className="font-semibold text-blue-600 hover:text-blue-500 hover:underline cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLogin ? "Sign up here" : "Log in here"}
            </button>
          </p>

          {/* Error Message */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {/* NAME FIELD (Register only) */}
            {!isLogin &&
              renderInput({
                label: "Full Name",
                name: "name",
                type: "text",
                placeholder: "John Doe",
                icon: User,
              })}

            {/* EMAIL FIELD */}
            {renderInput({
              label: "Email address",
              name: "email",
              type: "email",
              placeholder: "you@example.com",
              icon: Mail,
            })}

            {/* PASSWORD FIELD */}
            {renderInput({
              label: "Password",
              name: "password",
              type: "password",
              placeholder: "••••••••",
              icon: Lock,
              rightElement: isLogin && (
                <button
                  type="button"
                  onClick={() => setPasswordVisible(!passwordVisible)}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-500 hover:underline transition-colors"
                >
                  {passwordVisible ? "Hide" : "Show"}
                </button>
              ),
            })}

            {/* PROFILE PICTURE FIELD (Register only - Optional) */}
            {!isLogin && (
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Profile Picture <span className="text-gray-400 font-normal">(Optional)</span>
                </label>
                <div
                  className={`mt-1.5 flex items-center justify-center rounded-xl border-2 border-dashed 
                  ${formData.profile_pic ? "border-green-400 bg-green-50/30" : "border-gray-300 bg-gray-50/50"}
                  hover:bg-gray-50 transition-colors cursor-pointer relative group`}
                >
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    onChange={handleFileChange}
                    disabled={isLoading}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  <div className="space-y-1 text-center py-4 px-6">
                    {formData.profile_pic ? (
                      <CheckCircle className="mx-auto h-8 w-8 text-green-500" />
                    ) : (
                      <ImageIcon className="mx-auto h-8 w-8 text-gray-400 group-hover:text-gray-500 transition-colors" />
                    )}
                    <div className="flex text-xs text-gray-600">
                      <span className={`font-medium ${formData.profile_pic ? "text-green-600" : "text-blue-600"}`}>
                        {formData.profile_pic || "Upload a file"}
                      </span>
                    </div>
                    {!formData.profile_pic && <p className="text-[11px] text-gray-400">PNG, JPG, WebP up to 5MB</p>}
                  </div>
                </div>
              </div>
            )}

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={isLoading || !isFormValid()}
              className="flex w-full items-center justify-center gap-2 rounded-xl 
                bg-linear-to-r from-blue-600 to-indigo-600 py-3 px-4 
                text-sm font-semibold text-white shadow-lg shadow-blue-500/25
                hover:shadow-blue-500/40 hover:from-blue-500 hover:to-indigo-500
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none
                transition-all duration-200 mt-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  {isLogin ? "Signing in..." : "Creating account..."}
                </>
              ) : (
                <>
                  {isLogin ? "Sign In" : "Register Account"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            {/* Toggle mode bottom (mobile only) */}
            <div className="text-center text-sm text-gray-500 lg:hidden">
              {isLogin ? "Don't have an account?" : "Already registered?"}{" "}
              <button
                type="button"
                onClick={toggleMode}
                disabled={isLoading}
                className="font-semibold text-blue-600 hover:text-blue-500 hover:underline cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLogin ? "Sign up here" : "Log in here"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
