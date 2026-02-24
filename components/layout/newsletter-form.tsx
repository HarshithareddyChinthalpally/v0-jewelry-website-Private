"use client";

/**
 * NewsletterForm
 * Client component that handles newsletter subscription via the backend API.
 * Extracted from footer so the rest of footer stays a Server Component.
 */

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2 } from "lucide-react";
import { API_BASE_URL } from "@/lib/constants";

type State = "idle" | "loading" | "success" | "error";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || state === "loading") return;

    setState("loading");
    setMessage("");

    try {
      const res = await fetch(`${API_BASE_URL}/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        setState("success");
        setMessage(data.message || "Thank you for subscribing!");
        setEmail("");
      } else {
        setState("error");
        setMessage(data.detail || "Something went wrong. Please try again.");
      }
    } catch {
      setState("error");
      setMessage("Could not connect. Please try again later.");
    }
  }

  if (state === "success") {
    return (
      <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
        <CheckCircle className="h-4 w-4 shrink-0" />
        <span>{message}</span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex gap-2">
      <Input
        type="email"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (state === "error") setState("idle");
        }}
        required
        disabled={state === "loading"}
        className="flex-1 text-sm transition-all duration-300 focus:shadow-md"
        aria-label="Email address for newsletter"
      />
      <Button
        type="submit"
        size="sm"
        disabled={state === "loading"}
        className="transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 active:scale-95"
      >
        {state === "loading" ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          "Subscribe"
        )}
      </Button>
      {state === "error" && (
        <p className="absolute mt-10 text-xs text-red-500">{message}</p>
      )}
    </form>
  );
}
