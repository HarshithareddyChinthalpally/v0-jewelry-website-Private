/**
 * Login/Signup Page Component
 * Combined authentication page with toggle between Sign In and Sign Up forms
 */

"use client";

import React from "react"

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { BRAND_NAME } from "@/lib/constants";
import { isValidEmail, isValidPhone } from "@/lib/helpers";
import { Eye, EyeOff, Loader2 } from "lucide-react";

export default function AuthPage() {
  // Toggle between login and signup
  const [isSignUp, setIsSignUp] = useState(false);

  // Form state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Hooks
  const { login, signup } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  // Where to go after successful login
  const getRedirectPath = () => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const returnUrl = params.get("returnUrl");
      if (returnUrl) return decodeURIComponent(returnUrl);
    }
    return "/";
  };

  /**
   * Reset form when switching between login/signup
   */
  const handleToggleMode = () => {
    setIsSignUp(!isSignUp);
    setErrors({});
    setPassword("");
    setConfirmPassword("");
  };

  /**
   * Validate login form
   */
  const validateLoginForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!emailOrPhone.trim()) {
      newErrors.emailOrPhone = "Email or phone number is required";
    } else if (!isValidEmail(emailOrPhone) && !isValidPhone(emailOrPhone)) {
      newErrors.emailOrPhone = "Please enter a valid email or phone number";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Validate signup form
   */
  const validateSignUpForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!firstName.trim()) {
      newErrors.firstName = "First name is required";
    }

    if (!lastName.trim()) {
      newErrors.lastName = "Last name is required";
    }

    if (!emailOrPhone.trim()) {
      newErrors.emailOrPhone = "Email or phone number is required";
    } else if (!isValidEmail(emailOrPhone) && !isValidPhone(emailOrPhone)) {
      newErrors.emailOrPhone = "Please enter a valid email or phone number";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (!agreeToTerms) {
      newErrors.terms = "You must agree to the terms and conditions";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handle login submission
   */
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateLoginForm()) return;

    setIsLoading(true);
    try {
      const result = await login({
        emailOrPhone: emailOrPhone.trim(),
        password,
      });

      if (result.requiresOtp) {
        const returnParam = typeof window !== "undefined"
          ? `&returnUrl=${new URLSearchParams(window.location.search).get("returnUrl") || ""}`
          : "";
        router.push(`/verify-otp?identifier=${encodeURIComponent(emailOrPhone)}${returnParam}`);
        toast({
          title: "OTP Sent",
          description: "Please check your email/phone for the verification code.",
        });
      } else {
        toast({
          title: "Welcome back!",
          description: "You have successfully logged in.",
        });
        router.push(getRedirectPath());
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Login Failed",
        description: error instanceof Error ? error.message : "Invalid credentials. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handle signup submission
   */
  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateSignUpForm()) return;

    setIsLoading(true);
    try {
      const result = await signup({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        emailOrPhone: emailOrPhone.trim(),
        password,
      });

      if (result.requiresOtp) {
        toast({
          title: "Verification Required",
          description: "Please enter the OTP sent to your email/phone.",
        });
        const returnParam = typeof window !== "undefined"
          ? `&returnUrl=${new URLSearchParams(window.location.search).get("returnUrl") || ""}`
          : "";
        router.push(`/verify-otp?identifier=${encodeURIComponent(result.identifier)}${returnParam}`);
      } else {
        toast({
          title: "Account Created!",
          description: "Welcome to VivoJewels. You are now logged in.",
        });
        router.push(getRedirectPath());
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Signup Failed",
        description: error instanceof Error ? error.message : "Could not create account. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Decorative section */}
      <div className="hidden lg:flex lg:w-1/2 bg-secondary relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
        <div className="relative z-10 flex flex-col justify-center p-12 animate-[fadeIn_0.8s_ease-out]">
          <h1 className="text-5xl font-serif font-semibold text-foreground mb-4">
            {BRAND_NAME}
          </h1>
          <p className="text-xl text-muted-foreground leading-relaxed max-w-md">
            Discover exquisite handcrafted jewelry designed for the modern Indian woman.
          </p>
        </div>
        {/* Animated decorative circles */}
        <div className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-primary/5 animate-[float_6s_ease-in-out_infinite]" />
        <div className="absolute -top-16 -left-16 w-64 h-64 rounded-full bg-accent/10 animate-[float_8s_ease-in-out_infinite_reverse]" />
        <div className="absolute top-1/3 right-1/4 w-32 h-32 rounded-full bg-primary/10 animate-[float_5s_ease-in-out_infinite_1s]" />
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-[slideUp_0.6s_ease-out]">
          {/* Logo for mobile */}
          <div className="lg:hidden text-center mb-8">
            <h1 className="text-3xl font-serif font-semibold text-foreground">
              {BRAND_NAME}
            </h1>
          </div>

          {/* Form header with transition */}
          <div className="text-center mb-8">
            <h2 
              className="text-2xl font-serif font-semibold text-foreground mb-2 transition-all duration-500"
              key={isSignUp ? "signup-title" : "login-title"}
            >
              {isSignUp ? "Create Account" : "Welcome Back"}
            </h2>
            <p className="text-muted-foreground transition-all duration-500">
              {isSignUp ? "Join us to start shopping" : "Sign in to continue shopping"}
            </p>
          </div>

          {/* Login Form */}
          {!isSignUp && (
            <form onSubmit={handleLogin} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="emailOrPhone">Email or Phone Number</Label>
                <Input
                  id="emailOrPhone"
                  type="text"
                  placeholder="Enter email or phone number"
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  className={errors.emailOrPhone ? "border-destructive" : ""}
                  disabled={isLoading}
                  autoComplete="username"
                />
                {errors.emailOrPhone && (
                  <p className="text-sm text-destructive">{errors.emailOrPhone}</p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    href="/forgot-password"
                    className="text-sm text-primary hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={errors.password ? "border-destructive pr-10" : "pr-10"}
                    disabled={isLoading}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password}</p>
                )}
              </div>

              <Button 
                type="submit" 
                className="w-full transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98]" 
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Sign In"
                )}
              </Button>
            </form>
          )}

          {/* Signup Form */}
          {isSignUp && (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    type="text"
                    placeholder="First name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className={errors.firstName ? "border-destructive" : ""}
                    disabled={isLoading}
                  />
                  {errors.firstName && (
                    <p className="text-sm text-destructive">{errors.firstName}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    type="text"
                    placeholder="Last name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={errors.lastName ? "border-destructive" : ""}
                    disabled={isLoading}
                  />
                  {errors.lastName && (
                    <p className="text-sm text-destructive">{errors.lastName}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="signupEmailOrPhone">Email or Phone Number</Label>
                <Input
                  id="signupEmailOrPhone"
                  type="text"
                  placeholder="Enter email or phone number"
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  className={errors.emailOrPhone ? "border-destructive" : ""}
                  disabled={isLoading}
                />
                {errors.emailOrPhone && (
                  <p className="text-sm text-destructive">{errors.emailOrPhone}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="signupPassword">Password</Label>
                <div className="relative">
                  <Input
                    id="signupPassword"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={errors.password ? "border-destructive pr-10" : "pr-10"}
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-sm text-destructive">{errors.password}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={errors.confirmPassword ? "border-destructive pr-10" : "pr-10"}
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-sm text-destructive">{errors.confirmPassword}</p>
                )}
              </div>

              <div className="flex items-start space-x-2">
                <Checkbox
                  id="terms"
                  checked={agreeToTerms}
                  onCheckedChange={(checked) => setAgreeToTerms(checked as boolean)}
                  className="mt-1"
                />
                <div className="space-y-1">
                  <label
                    htmlFor="terms"
                    className="text-sm leading-tight cursor-pointer"
                  >
                    I agree to the{" "}
                    <Link href="/terms" className="text-primary hover:underline">
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" className="text-primary hover:underline">
                      Privacy Policy
                    </Link>
                  </label>
                  {errors.terms && (
                    <p className="text-sm text-destructive">{errors.terms}</p>
                  )}
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 active:scale-[0.98]" 
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  "Create Account"
                )}
              </Button>
            </form>
          )}

          {/* Toggle between login and signup */}
          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground">
              {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
              <button
                type="button"
                onClick={handleToggleMode}
                className="text-primary font-semibold hover:underline transition-all duration-300 hover:text-primary/80"
              >
                {isSignUp ? "Sign In" : "Sign Up"}
              </button>
            </p>
          </div>

          {/* Back to home */}
          <div className="mt-6 text-center">
            <Link 
              href="/" 
              className="text-sm text-muted-foreground hover:text-foreground transition-all duration-300 inline-flex items-center gap-1 hover:gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
