/**
 * Forgot Password Page Component
 * Allows users to request a password reset link
 * Sends email/SMS with reset instructions
 */

"use client";

import React from "react"

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { BRAND_NAME } from "@/lib/constants";
import { authApi } from "@/lib/api";
import { isValidEmail, isValidPhone } from "@/lib/helpers";
import { Loader2, ArrowLeft, Mail, CheckCircle2 } from "lucide-react";

/**
 * ForgotPasswordPage - Password reset request form
 * Supports both email and phone number
 */
export default function ForgotPasswordPage() {
  // Form state
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  // Toast hook
  const { toast } = useToast();

  // --------------------------------------------------------------------------
  // FORM VALIDATION
  // --------------------------------------------------------------------------

  /**
   * Validate form input
   * @returns True if input is valid
   */
  const validateForm = (): boolean => {
    if (!emailOrPhone.trim()) {
      setError("Email or phone number is required");
      return false;
    }

    if (!isValidEmail(emailOrPhone) && !isValidPhone(emailOrPhone)) {
      setError("Please enter a valid email or phone number");
      return false;
    }

    setError("");
    return true;
  };

  // --------------------------------------------------------------------------
  // FORM SUBMISSION
  // --------------------------------------------------------------------------

  /**
   * Handle forgot password form submission
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    try {
      await authApi.forgotPassword({
        emailOrPhone: emailOrPhone.trim(),
      });

      setIsSubmitted(true);
      toast({
        title: "Reset Link Sent",
        description: "Check your email or phone for the reset link.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Request Failed",
        description: error instanceof Error ? error.message : "Please try again later.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // --------------------------------------------------------------------------
  // SUCCESS STATE RENDER
  // --------------------------------------------------------------------------

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-background">
        <div className="w-full max-w-md text-center">
          {/* Success icon */}
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6">
            <CheckCircle2 className="h-8 w-8 text-primary" />
          </div>

          {/* Success message */}
          <h1 className="text-2xl font-serif font-semibold text-foreground mb-2">
            Check Your Inbox
          </h1>
          <p className="text-muted-foreground mb-6">
            We sent a password reset link to{" "}
            <span className="font-medium text-foreground">{emailOrPhone}</span>
          </p>

          {/* Instructions */}
          <div className="bg-secondary rounded-lg p-4 mb-6 text-left">
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-primary mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">
                  Didn&apos;t receive the email?
                </p>
                <ul className="text-sm text-muted-foreground mt-1 space-y-1">
                  <li>Check your spam folder</li>
                  <li>Make sure you entered the correct email</li>
                  <li>Wait a few minutes and try again</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <Button
              onClick={() => setIsSubmitted(false)}
              variant="outline"
              className="w-full"
            >
              Try Different Email/Phone
            </Button>
            <Link href="/login" className="block">
              <Button variant="ghost" className="w-full">
                Back to Login
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // FORM RENDER
  // --------------------------------------------------------------------------

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md">
        {/* Back button */}
        <Link
          href="/login"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground mb-8"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Login
        </Link>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-serif font-semibold text-foreground mb-2">
            {BRAND_NAME}
          </h1>
          <h2 className="text-xl font-medium text-foreground mb-2">
            Forgot Password?
          </h2>
          <p className="text-muted-foreground">
            No worries, we&apos;ll send you reset instructions.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email/Phone field */}
          <div className="space-y-2">
            <Label htmlFor="emailOrPhone">Email or Phone Number</Label>
            <Input
              id="emailOrPhone"
              type="text"
              placeholder="Enter email or phone number"
              value={emailOrPhone}
              onChange={(e) => setEmailOrPhone(e.target.value)}
              className={error ? "border-destructive" : ""}
              disabled={isLoading}
              autoComplete="username"
              autoFocus
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          {/* Submit button */}
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              "Send Reset Link"
            )}
          </Button>
        </form>

        {/* Login link */}
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Remember your password?{" "}
          <Link href="/login" className="text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
