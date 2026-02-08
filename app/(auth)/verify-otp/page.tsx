/**
 * OTP Verification Page Component
 * Allows users to verify their identity with a one-time password
 * Supports resend OTP functionality
 */

"use client";

import React from "react";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { BRAND_NAME } from "@/lib/constants";
import { authApi } from "@/lib/api";
import { Loader2, ArrowLeft } from "lucide-react";

/** Length of the OTP code */
const OTP_LENGTH = 6;

/** Countdown duration for resend OTP (in seconds) */
const RESEND_COUNTDOWN = 30;

/**
 * OTPInput - Individual OTP digit input component
 */
function OTPInput({
  value,
  onChange,
  onKeyDown,
  onPaste,
  inputRef,
  disabled,
}: {
  value: string;
  onChange: (value: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onPaste: (e: React.ClipboardEvent) => void;
  inputRef: React.RefObject<HTMLInputElement | null>;
  disabled: boolean;
}) {
  return (
    <Input
      ref={inputRef}
      type="text"
      inputMode="numeric"
      maxLength={1}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/\D/g, ""))}
      onKeyDown={onKeyDown}
      onPaste={onPaste}
      className="w-12 h-14 text-center text-xl font-semibold"
      disabled={disabled}
    />
  );
}

/**
 * VerifyOTPContent - Main OTP verification form content
 */
function VerifyOTPContent() {
  // Get identifier from URL params
  const searchParams = useSearchParams();
  const identifier = searchParams.get("identifier") || "";

  // OTP state - array of 6 digits
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [isLoading, setIsLoading] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(RESEND_COUNTDOWN);
  const [canResend, setCanResend] = useState(false);

  // Refs for input focus management
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Hooks
  const { verifyOtp } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  // --------------------------------------------------------------------------
  // RESEND COUNTDOWN TIMER
  // --------------------------------------------------------------------------

  useEffect(() => {
    if (resendCountdown > 0) {
      const timer = setTimeout(
        () => setResendCountdown(resendCountdown - 1),
        1000,
      );
      return () => clearTimeout(timer);
    } else {
      setCanResend(true);
    }
  }, [resendCountdown]);

  // --------------------------------------------------------------------------
  // OTP INPUT HANDLERS
  // --------------------------------------------------------------------------

  /**
   * Handle input change for OTP digit
   */
  const handleOtpChange = (index: number, value: string) => {
    // Update OTP array
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input if value entered
    if (value && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit if all digits entered
    if (
      newOtp.every((digit) => digit) &&
      newOtp.join("").length === OTP_LENGTH
    ) {
      handleSubmit(newOtp.join(""));
    }
  };

  /**
   * Handle keyboard navigation between inputs
   */
  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      // Move to previous input on backspace if current is empty
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  /**
   * Handle paste to fill all OTP inputs
   */
  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    if (pastedData) {
      const newOtp = [...otp];
      pastedData.split("").forEach((digit, index) => {
        newOtp[index] = digit;
      });
      setOtp(newOtp);

      // Focus last filled input or last input
      const focusIndex = Math.min(pastedData.length, OTP_LENGTH - 1);
      inputRefs.current[focusIndex]?.focus();

      // Auto-submit if all digits pasted
      if (pastedData.length === OTP_LENGTH) {
        handleSubmit(pastedData);
      }
    }
  };

  // --------------------------------------------------------------------------
  // FORM SUBMISSION
  // --------------------------------------------------------------------------

  /**
   * Submit OTP for verification
   */
  const handleSubmit = async (otpCode?: string) => {
    const code = otpCode || otp.join("");

    if (code.length !== OTP_LENGTH) {
      toast({
        variant: "destructive",
        title: "Invalid OTP",
        description: "Please enter all 6 digits.",
      });
      return;
    }

    setIsLoading(true);
    try {
      await verifyOtp({
        emailOrPhone: identifier,
        otp: code,
      });

      toast({
        title: "Verification Successful",
        description: "Your account has been verified.",
      });
      router.push("/");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Verification Failed",
        description:
          error instanceof Error
            ? error.message
            : "Invalid OTP. Please try again.",
      });
      // Clear OTP on error
      setOtp(Array(OTP_LENGTH).fill(""));
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  // --------------------------------------------------------------------------
  // RESEND OTP
  // --------------------------------------------------------------------------

  /**
   * Request new OTP
   */
  const handleResendOtp = async () => {
    if (!canResend) return;

    setIsLoading(true);
    try {
      await authApi.login({
        emailOrPhone: identifier,
        password: "", // Empty password triggers OTP resend
      });

      toast({
        title: "OTP Sent",
        description: "A new verification code has been sent.",
      });

      // Reset countdown
      setResendCountdown(RESEND_COUNTDOWN);
      setCanResend(false);
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Failed to Resend",
        description:
          error instanceof Error ? error.message : "Please try again later.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // --------------------------------------------------------------------------
  // RENDER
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
            Verify Your Account
          </h2>
          <p className="text-muted-foreground">
            We sent a verification code to{" "}
            <span className="font-medium text-foreground">{identifier}</span>
          </p>
        </div>

        {/* OTP Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="space-y-6"
        >
          <div className="flex justify-center gap-3">
            {otp.map((digit, index) => (
              <OTPInput
                key={index}
                value={digit}
                onChange={(value) => handleOtpChange(index, value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                onPaste={handlePaste}
                inputRef={(el) => {
                  inputRefs.current[index] = el;
                }}
                disabled={isLoading}
              />
            ))}
          </div>

          {/* Submit button */}
          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              "Verify OTP"
            )}
          </Button>
        </form>

        {/* Resend OTP */}
        <div className="mt-6 text-center">
          {canResend ? (
            <button
              onClick={handleResendOtp}
              className="text-primary hover:underline text-sm"
              disabled={isLoading}
            >
              Resend OTP
            </button>
          ) : (
            <p className="text-sm text-muted-foreground">
              Resend code in {resendCountdown}s
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * VerifyOTPPage - OTP verification page with Suspense wrapper
 */
export default function VerifyOTPPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      }
    >
      <VerifyOTPContent />
    </Suspense>
  );
}
