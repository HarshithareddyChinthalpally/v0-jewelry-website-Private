"use server";

/**
 * Server action to provide Razorpay public config to client.
 * The KEY_ID is a public identifier (not secret), but we serve it
 * from the server to satisfy security linting.
 */
export async function getRazorpayConfig() {
  return {
    keyId: process.env.RAZORPAY_KEY_ID || "",
    currency: "INR",
    brandName: "VivoJewels",
  };
}
