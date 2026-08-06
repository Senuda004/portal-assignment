// Login page — validates the form locally with Zod before hitting the API.
// On success, stores user info in localStorage and redirects to /dashboard.

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod"; // Connects Zod schema to react-hook-form
import { z } from "zod";
import { login } from "@/lib/api/auth";
import { Eye, EyeOff, Store, Loader2 } from "lucide-react";

// Zod schema — validates before the form submits
const schema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
type LoginForm = z.infer<typeof schema>; // Derive the TypeScript type from the schema

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState(""); // Displayed when the API returns 401

  const {
    register,      // Connects an input to react-hook-form
    handleSubmit,  // Wraps the submit handler — only calls it if validation passes
    formState: { errors, isSubmitting }, // errors = field errors, isSubmitting = loading state
  } = useForm<LoginForm>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: LoginForm) => {
    setServerError("");
    try {
      const res = await login(data); // Sends credentials to POST /auth/login, saves JWT in cookie
      localStorage.setItem("dealport_user", JSON.stringify(res.user)); // Saved for display in sidebar
      router.push("/dashboard");
    } catch {
      setServerError("Invalid email or password. Try: admin@dealport.com / Admin@123");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0fdf4] via-white to-[#ecfdf5] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <span className="text-[32px] font-bold text-[#023337] tracking-tight">DEAL</span>
          <Store className="w-8 h-8 text-[#4ea674]" />
          <span className="text-[32px] font-bold text-[#023337] tracking-tight">RT</span>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8">
          <div className="mb-6">
            <h1 className="text-[24px] font-bold text-[#023337]">Welcome back!</h1>
            <p className="text-[14px] text-[#6a717f] mt-1">Sign in to your admin dashboard</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            {/* Email */}
            <div>
              <label className="text-[14px] font-bold text-[#023337] block mb-2">
                Email Address
              </label>
              <input
                {...register("email")} // Registers the input with react-hook-form
                type="email"
                placeholder="admin@dealport.com"
                className="w-full h-12 px-3 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg text-[15px] text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all"
              />
              {errors.email && (
                <p className="text-[12px] text-red-500 mt-1">{errors.email.message}</p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="text-[14px] font-bold text-[#023337] block mb-2">
                Password
              </label>
              <div className="relative">
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"} // Toggle between text/password
                  placeholder="••••••••"
                  className="w-full h-12 px-3 pr-10 bg-[#f9fafb] border border-[#e5e7eb] rounded-lg text-[15px] text-[#023337] placeholder:text-[#94a3b8] outline-none focus:border-[#4ea674] focus:ring-2 focus:ring-[#4ea674]/20 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94a3b8] hover:text-[#6a717f]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-[12px] text-red-500 mt-1">{errors.password.message}</p>
              )}
            </div>

            {/* API error shown when login fails */}
            {serverError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-[13px] text-red-600">
                {serverError}
              </div>
            )}

            {/* Pre-filled seed credentials hint for reviewers */}
            <div className="bg-[#f0fdf4] border border-[#dcfce7] rounded-lg p-3">
              <p className="text-[12px] text-[#16a34a] font-medium">Seed credentials:</p>
              <p className="text-[12px] text-[#16a34a]">admin@dealport.com / Admin@123</p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting} // Prevents double submission
              className="h-12 bg-[#4ea674] hover:bg-[#3d8f62] disabled:opacity-60 text-white text-[15px] font-bold rounded-lg transition-colors flex items-center justify-center gap-2 mt-2"
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
              {isSubmitting ? "Signing in..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
