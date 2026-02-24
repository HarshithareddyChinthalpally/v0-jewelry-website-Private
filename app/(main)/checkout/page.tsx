"use client";

/**
 * Checkout Page
 * Multi-step checkout with address, payment (Razorpay), and order confirmation
 * PROTECTED: Requires authentication to access
 * PAYMENT: Razorpay integration with UPI, Cards, Net Banking
 */

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  MapPin,
  ShieldCheck,
  Smartphone,
  Building,
  Wallet,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";
import { ProtectedRoute } from "@/components/auth/protected-route";
import { useToast } from "@/hooks/use-toast";
import { formatPrice } from "@/lib/helpers";
import { INDIAN_STATES, BRAND_NAME } from "@/lib/constants";
import { userApi } from "@/lib/api";
import type { Address } from "@/lib/types";
import {
  createOrder,
  verifyPaymentSignature,
  openRazorpayCheckout,
  rupeesToPaise,
  isRazorpayConfigured,
  type RazorpayPaymentResponse,
  type RazorpayError,
} from "@/lib/razorpay";

// Checkout steps
const STEPS = [
  { id: 1, name: "Address", icon: MapPin },
  { id: 2, name: "Payment", icon: CreditCard },
  { id: 3, name: "Confirm", icon: Check },
];

// Payment method options (Razorpay supported)
const PAYMENT_METHODS = [
  {
    id: "upi",
    name: "UPI",
    description:
      "Pay instantly using Google Pay, PhonePe, Paytm, or any UPI app",
    icon: Smartphone,
    recommended: true,
  },
  {
    id: "card",
    name: "Credit/Debit Card",
    description: "Visa, Mastercard, RuPay, American Express",
    icon: CreditCard,
    recommended: false,
  },
  {
    id: "netbanking",
    name: "Net Banking",
    description: "All major Indian banks supported",
    icon: Building,
    recommended: false,
  },
  {
    id: "wallet",
    name: "Wallets",
    description: "Paytm, PhonePe, Amazon Pay, Mobikwik",
    icon: Wallet,
    recommended: false,
  },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();

  // Step state
  const [currentStep, setCurrentStep] = useState(1);

  // Address form state
  const [address, setAddress] = useState({
    fullName: user?.name || "",
    phone: user?.phone || "",
    email: user?.email || "",
    houseFlat: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
  });

  // Saved addresses state
  const [savedAddresses, setSavedAddresses] = useState<Address[]>([]);
  const [selectedSavedAddressId, setSelectedSavedAddressId] = useState<string | null>(null);
  const [addressesLoading, setAddressesLoading] = useState(false);

  // Payment state
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [processing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Order state
  const [orderId, setOrderId] = useState<string | null>(null);
  const [paymentId, setPaymentId] = useState<string | null>(null);

  // Calculate totals
  const shipping = subtotal > 999 ? 0 : 99;
  const total = subtotal + shipping;

  // Update address when user changes
  useEffect(() => {
    if (user) {
      setAddress((prev) => ({
        ...prev,
        fullName: user.name || prev.fullName,
        phone: user.phone || prev.phone,
        email: user.email || prev.email,
      }));
    }
  }, [user]);

  // Load saved addresses on mount
  useEffect(() => {
    if (!user) return;
    setAddressesLoading(true);
    userApi.getAddresses()
      .then((res) => {
        const addrs: Address[] = res?.data?.addresses ?? res?.data ?? [];
        setSavedAddresses(addrs);
        // Auto-select default address
        const def = addrs.find((a) => a.isDefault) ?? addrs[0];
        if (def) {
          setSelectedSavedAddressId(def.id);
          setAddress((prev) => ({
            ...prev,
            fullName: def.fullName || prev.fullName,
            phone: def.phone || prev.phone,
            email: def.email || prev.email,
            houseFlat: def.houseFlat,
            street: def.street,
            city: def.city,
            state: def.state,
            zipCode: def.zipCode,
          }));
        }
      })
      .catch(() => {/* silent — user can still enter manually */})
      .finally(() => setAddressesLoading(false));
  }, [user]);

  // Redirect if cart is empty
  useEffect(() => {
    if (items.length === 0 && !orderId) {
      router.push("/cart");
    }
  }, [items.length, orderId, router]);

  // Apply a saved address to the form
  const applySavedAddress = (addr: Address) => {
    setSelectedSavedAddressId(addr.id);
    setAddress((prev) => ({
      ...prev,
      fullName: addr.fullName,
      phone: addr.phone,
      email: addr.email || prev.email,
      houseFlat: addr.houseFlat,
      street: addr.street,
      city: addr.city,
      state: addr.state,
      zipCode: addr.zipCode,
    }));
  };

  // Handle address form change
  const handleAddressChange = (field: string, value: string) => {
    setSelectedSavedAddressId(null); // deselect saved address when editing manually
    setAddress((prev) => ({ ...prev, [field]: value }));
  };

  // Handle next step
  const handleNextStep = () => {
    if (currentStep === 1) {
      if (!address.fullName.trim() || address.fullName.trim().length < 2) {
        toast({ title: "Full name required", description: "Please enter the recipient's full name.", variant: "destructive" });
        return;
      }
      if (!/^[6-9]\d{9}$/.test(address.phone.replace(/\s/g, ""))) {
        toast({ title: "Invalid phone number", description: "Enter a valid 10-digit Indian mobile number (starts with 6–9).", variant: "destructive" });
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email)) {
        toast({ title: "Invalid email address", description: "Please enter a valid email — we'll send your order confirmation here.", variant: "destructive" });
        return;
      }
      if (!address.houseFlat.trim() || address.houseFlat.trim().length < 3) {
        toast({ title: "House / Flat details required", description: "Please enter your flat number and building name.", variant: "destructive" });
        return;
      }
      if (!address.city.trim()) {
        toast({ title: "City required", description: "Please enter your city name.", variant: "destructive" });
        return;
      }
      if (!address.state) {
        toast({ title: "State not selected", description: "Please select your state from the dropdown.", variant: "destructive" });
        return;
      }
      if (!/^\d{6}$/.test(address.zipCode)) {
        toast({ title: "Invalid PIN code", description: "Please enter a valid 6-digit Indian PIN code.", variant: "destructive" });
        return;
      }
    }
    setPaymentError(null);
    setCurrentStep((prev) => Math.min(3, prev + 1));
  };

  // Handle previous step
  const handlePrevStep = () => {
    setPaymentError(null);
    setCurrentStep((prev) => Math.max(1, prev - 1));
  };

  // Handle Razorpay payment
  const handlePayment = async () => {
    setProcessing(true);
    setPaymentError(null);

    try {
      // Step 1: Create order on backend
      const orderPayload = {
        amount: rupeesToPaise(total), // Convert to paise
        shippingAddress: address,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
        })),
        notes: {
          preferredPaymentMethod: paymentMethod,
        },
        idempotencyKey: crypto.randomUUID(),
      };

      const orderResponse = await createOrder(orderPayload);
      const { orderId: newOrderId, razorpayOrderId, amount } = orderResponse;

      // Step 2: Open Razorpay checkout
      await openRazorpayCheckout({
        orderId: newOrderId,
        razorpayOrderId,
        amount,
        customerName: address.fullName,
        customerEmail: address.email,
        customerPhone: address.phone,
        preferredMethod: paymentMethod as
          | "upi"
          | "card"
          | "netbanking"
          | "wallet",
        onSuccess: async (response: RazorpayPaymentResponse) => {
          // Step 3: Verify payment on backend
          try {
            const verifyResponse = await verifyPaymentSignature({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              orderId: newOrderId,
            });

            if (verifyResponse.success) {
              // Payment successful
              setOrderId(newOrderId);
              setPaymentId(response.razorpay_payment_id);
              clearCart();

              toast({
                title: "Payment Successful!",
                description: `Order #${newOrderId} confirmed`,
              });
            } else {
              setPaymentError(
                "Payment verification failed. Please contact support.",
              );
            }
          } catch {
            setPaymentError(
              "Payment verification failed. Please contact support.",
            );
          } finally {
            setProcessing(false);
          }
        },
        onError: (error: RazorpayError) => {
          setPaymentError(
            error.description || "Payment failed. Please try again.",
          );
          setProcessing(false);
        },
        onDismiss: () => {
          setProcessing(false);
          toast({
            title: "Payment Cancelled",
            description: "You can try again when ready",
          });
        },
      });
    } catch (error) {
      setPaymentError(
        error instanceof Error ? error.message : "Failed to initiate payment",
      );
      setProcessing(false);
    }
  };

  // Order success state
  if (orderId) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center animate-[fadeIn_0.5s_ease-out]">
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 animate-[scaleIn_0.3s_ease-out]">
              <Check className="h-10 w-10 text-green-600" />
            </div>
            <h1 className="font-serif text-3xl font-semibold text-foreground">
              Payment Successful!
            </h1>
            <p className="mt-2 text-muted-foreground">
              Thank you for your order. We&apos;ll send you a confirmation email
              shortly.
            </p>

            <div className="mt-8 rounded-xl bg-muted p-6 text-left space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">Order ID</span>
                <span className="font-semibold text-foreground">{orderId}</span>
              </div>
              {paymentId && (
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">
                    Payment ID
                  </span>
                  <span className="font-mono text-sm text-foreground">
                    {paymentId}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Amount Paid
                </span>
                <span className="font-semibold text-foreground">
                  {formatPrice(total)}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between items-center">
                <span className="text-sm text-muted-foreground">
                  Delivery Address
                </span>
                <span className="text-sm text-foreground text-right max-w-[200px]">
                  {address.city}, {address.state}
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <Button
                asChild
                className="transition-all duration-300 hover:shadow-lg"
              >
                <Link href="/account/orders">Track Order</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/products">Continue Shopping</Link>
              </Button>
            </div>

            <p className="mt-6 text-xs text-muted-foreground">
              A confirmation email has been sent to {address.email}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <ProtectedRoute redirectTo="/login">
      <div className="min-h-screen bg-background">
        {/* Page Header */}
        <div className="border-b border-border bg-card">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-foreground">
              Checkout
            </h1>
            {/* Step Indicator */}
            <div className="mt-6 flex items-center justify-center gap-4">
              {STEPS.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div
                    className={`flex items-center gap-2 transition-colors duration-300 ${
                      currentStep >= step.id
                        ? "text-primary"
                        : "text-muted-foreground"
                    }`}
                  >
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full transition-all duration-300 ${
                        currentStep >= step.id
                          ? "bg-primary text-primary-foreground shadow-md"
                          : "bg-muted"
                      }`}
                    >
                      {currentStep > step.id ? (
                        <Check className="h-5 w-5" />
                      ) : (
                        <step.icon className="h-5 w-5" />
                      )}
                    </div>
                    <span className="hidden text-sm font-medium sm:inline">
                      {step.name}
                    </span>
                  </div>
                  {index < STEPS.length - 1 && (
                    <div
                      className={`mx-4 h-0.5 w-8 sm:w-16 transition-colors duration-300 ${
                        currentStep > step.id ? "bg-primary" : "bg-border"
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Main Content */}
            <div className="lg:col-span-2">
              {/* Step 1: Address */}
              {currentStep === 1 && (
                <Card className="animate-[fadeIn_0.3s_ease-out]">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-serif">
                      <MapPin className="h-5 w-5 text-primary" />
                      Shipping Address
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Saved address picker */}
                    {addressesLoading && (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Loading saved addresses…
                      </div>
                    )}
                    {!addressesLoading && savedAddresses.length > 0 && (
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Saved Addresses</Label>
                        <div className="grid gap-2 sm:grid-cols-2">
                          {savedAddresses.map((addr) => (
                            <button
                              key={addr.id}
                              type="button"
                              onClick={() => applySavedAddress(addr)}
                              className={`w-full rounded-lg border p-3 text-left text-sm transition-all duration-200 ${
                                selectedSavedAddressId === addr.id
                                  ? "border-primary bg-primary/5 ring-1 ring-primary"
                                  : "border-border bg-background hover:border-primary/50 hover:bg-secondary/40"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="font-medium text-foreground truncate">{addr.fullName}</p>
                                  <p className="text-xs text-muted-foreground mt-0.5 truncate">
                                    {addr.houseFlat}, {addr.street ? `${addr.street}, ` : ""}{addr.city}
                                  </p>
                                  <p className="text-xs text-muted-foreground truncate">
                                    {addr.state} — {addr.zipCode}
                                  </p>
                                </div>
                                <div className="flex shrink-0 flex-col items-end gap-1">
                                  {selectedSavedAddressId === addr.id && (
                                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary">
                                      <Check className="h-3 w-3 text-primary-foreground" />
                                    </span>
                                  )}
                                  {addr.isDefault && (
                                    <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                                      Default
                                    </span>
                                  )}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Select an address above or edit the fields below to use a different one.
                        </p>
                        <Separator />
                      </div>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="fullName">Full Name *</Label>
                        <Input
                          id="fullName"
                          value={address.fullName}
                          onChange={(e) =>
                            handleAddressChange("fullName", e.target.value)
                          }
                          placeholder="Enter your full name"
                          className="transition-all duration-200"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={address.phone}
                          onChange={(e) =>
                            handleAddressChange(
                              "phone",
                              e.target.value.replace(/\D/g, "").slice(0, 10),
                            )
                          }
                          placeholder="10-digit mobile number"
                          className="transition-all duration-200"
                        />
                        {address.phone &&
                          !/^[6-9]\d{9}$/.test(address.phone) && (
                            <p className="text-xs text-destructive">
                              Enter valid 10-digit mobile number
                            </p>
                          )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={address.email}
                        onChange={(e) =>
                          handleAddressChange("email", e.target.value)
                        }
                        placeholder="your@email.com"
                        className="transition-all duration-200"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="houseFlat">
                        House / Flat / Building *
                      </Label>
                      <Textarea
                        id="houseFlat"
                        value={address.houseFlat}
                        onChange={(e) =>
                          handleAddressChange("houseFlat", e.target.value)
                        }
                        placeholder="House/Flat No., Building Name"
                        rows={2}
                        className="transition-all duration-200"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="street">
                        Street / Landmark (Optional)
                      </Label>
                      <Input
                        id="street"
                        value={address.street}
                        onChange={(e) =>
                          handleAddressChange("street", e.target.value)
                        }
                        placeholder="Street, Landmark, Area"
                        className="transition-all duration-200"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="space-y-2">
                        <Label htmlFor="city">City *</Label>
                        <Input
                          id="city"
                          value={address.city}
                          onChange={(e) =>
                            handleAddressChange("city", e.target.value)
                          }
                          placeholder="City"
                          className="transition-all duration-200"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="state">State *</Label>
                        <Select
                          value={address.state}
                          onValueChange={(value) =>
                            handleAddressChange("state", value)
                          }
                        >
                          <SelectTrigger id="state">
                            <SelectValue placeholder="Select state" />
                          </SelectTrigger>
                          <SelectContent>
                            {INDIAN_STATES.map((state) => (
                              <SelectItem key={state} value={state}>
                                {state}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="zipCode">PIN Code *</Label>
                        <Input
                          id="zipCode"
                          value={address.zipCode}
                          onChange={(e) =>
                            handleAddressChange(
                              "zipCode",
                              e.target.value.replace(/\D/g, "").slice(0, 6),
                            )
                          }
                          placeholder="6-digit PIN"
                          maxLength={6}
                          className="transition-all duration-200"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 2: Payment Method Selection */}
              {currentStep === 2 && (
                <Card className="animate-[fadeIn_0.3s_ease-out]">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 font-serif">
                      <CreditCard className="h-5 w-5 text-primary" />
                      Select Payment Method
                    </CardTitle>
                    <p className="text-sm text-muted-foreground mt-1">
                      Secure payment powered by Razorpay
                    </p>
                  </CardHeader>
                  <CardContent>
                    <RadioGroup
                      value={paymentMethod}
                      onValueChange={setPaymentMethod}
                      className="space-y-3"
                    >
                      {PAYMENT_METHODS.map((method) => (
                        <div
                          key={method.id}
                          className={`flex items-center space-x-4 rounded-xl border p-4 cursor-pointer transition-all duration-300 hover:shadow-md ${
                            paymentMethod === method.id
                              ? "border-primary bg-primary/5 shadow-sm"
                              : "border-input hover:border-primary/50"
                          }`}
                          onClick={() => setPaymentMethod(method.id)}
                        >
                          <RadioGroupItem value={method.id} id={method.id} />
                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors ${
                              paymentMethod === method.id
                                ? "bg-primary text-primary-foreground"
                                : "bg-muted"
                            }`}
                          >
                            <method.icon className="h-5 w-5" />
                          </div>
                          <Label
                            htmlFor={method.id}
                            className="flex-1 cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{method.name}</span>
                              {method.recommended && (
                                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                                  Recommended
                                </span>
                              )}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {method.description}
                            </div>
                          </Label>
                        </div>
                      ))}
                    </RadioGroup>

                    {/* Security Notice */}
                    <div className="mt-6 flex items-start gap-3 rounded-xl bg-green-50 dark:bg-green-950/30 p-4 border border-green-200 dark:border-green-900">
                      <ShieldCheck className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-green-800 dark:text-green-200">
                          100% Secure Payment
                        </p>
                        <p className="text-xs text-green-700 dark:text-green-300 mt-0.5">
                          Your payment is protected by Razorpay&apos;s
                          bank-grade security. We never store your card details.
                        </p>
                      </div>
                    </div>

                    {/* Razorpay Badge */}
                    <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                      <span>Powered by</span>
                      <span className="font-semibold text-foreground">
                        Razorpay
                      </span>
                      <span className="text-muted-foreground">|</span>
                      <span>PCI DSS Compliant</span>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Step 3: Review & Pay */}
              {currentStep === 3 && (
                <div className="space-y-6 animate-[fadeIn_0.3s_ease-out]">
                  {/* Payment Error */}
                  {paymentError && (
                    <div className="flex items-start gap-3 rounded-xl bg-destructive/10 p-4 border border-destructive/20">
                      <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-destructive">
                          Payment Failed
                        </p>
                        <p className="text-xs text-destructive/80 mt-0.5">
                          {paymentError}
                        </p>
                      </div>
                    </div>
                  )}

                  <Card>
                    <CardHeader>
                      <CardTitle className="font-serif">
                        Shipping Address
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="font-medium text-foreground">
                        {address.fullName}
                      </p>
                      <p className="text-muted-foreground">{address.phone}</p>
                      <p className="text-muted-foreground">{address.email}</p>
                      <p className="mt-2 text-muted-foreground">
                        {address.houseFlat}
                        {address.street && `, ${address.street}`}
                      </p>
                      <p className="text-muted-foreground">
                        {address.city}, {address.state} - {address.zipCode}
                      </p>
                      <Button
                        variant="link"
                        className="px-0 h-auto mt-2"
                        onClick={() => setCurrentStep(1)}
                      >
                        Edit Address
                      </Button>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="font-serif">
                        Order Items ({items.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {items.map((item) => (
                        <div key={item.id} className="flex gap-4">
                          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-muted">
                            <Image
                              src={item.image || "/placeholder.svg"}
                              alt={item.name}
                              fill
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground truncate">
                              {item.name}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Qty: {item.quantity}
                            </p>
                            {item.originalPrice &&
                              item.originalPrice > item.price && (
                                <p className="text-xs text-muted-foreground line-through">
                                  {formatPrice(
                                    item.originalPrice * item.quantity,
                                  )}
                                </p>
                              )}
                          </div>
                          <p className="font-semibold text-foreground">
                            {formatPrice(item.price * item.quantity)}
                          </p>
                        </div>
                      ))}
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="font-serif">
                        Payment Method
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-3">
                        {PAYMENT_METHODS.find((m) => m.id === paymentMethod)
                          ?.icon && (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                            {(() => {
                              const Icon = PAYMENT_METHODS.find(
                                (m) => m.id === paymentMethod,
                              )?.icon;
                              return Icon ? (
                                <Icon className="h-5 w-5 text-primary" />
                              ) : null;
                            })()}
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-foreground">
                            {
                              PAYMENT_METHODS.find(
                                (m) => m.id === paymentMethod,
                              )?.name
                            }
                          </p>
                          <p className="text-sm text-muted-foreground">
                            You&apos;ll be redirected to complete payment
                            securely
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="link"
                        className="px-0 h-auto mt-2"
                        onClick={() => setCurrentStep(2)}
                      >
                        Change Payment Method
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="mt-6 flex justify-between">
                {currentStep > 1 ? (
                  <Button
                    variant="outline"
                    onClick={handlePrevStep}
                    disabled={processing}
                    className="transition-all duration-300 bg-transparent"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                  </Button>
                ) : (
                  <Button variant="outline" asChild>
                    <Link href="/cart">
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Back to Cart
                    </Link>
                  </Button>
                )}

                {currentStep < 3 ? (
                  <Button
                    onClick={handleNextStep}
                    className="transition-all duration-300 hover:shadow-lg"
                  >
                    Continue
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Button
                    onClick={handlePayment}
                    disabled={processing}
                    className="min-w-[180px] transition-all duration-300 hover:shadow-lg"
                  >
                    {processing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="mr-2 h-4 w-4" />
                        Pay {formatPrice(total)}
                      </>
                    )}
                  </Button>
                )}
              </div>
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-1">
              <Card className="lg:sticky lg:top-4">
                <CardHeader>
                  <CardTitle className="font-serif">Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Items Preview */}
                  <div className="space-y-3 max-h-48 overflow-y-auto">
                    {items.slice(0, 3).map((item) => (
                      <div key={item.id} className="flex gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-muted">
                          <Image
                            src={item.image || "/placeholder.svg"}
                            alt={item.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">
                            {item.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Qty: {item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                    {items.length > 3 && (
                      <p className="text-sm text-muted-foreground">
                        +{items.length - 3} more items
                      </p>
                    )}
                  </div>

                  <Separator />

                  {/* Price Breakdown */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="text-foreground">
                        {formatPrice(subtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="text-foreground">
                        {shipping === 0 ? (
                          <span className="text-green-600">FREE</span>
                        ) : (
                          formatPrice(shipping)
                        )}
                      </span>
                    </div>
                    {shipping > 0 && (
                      <p className="text-xs text-muted-foreground">
                        Add {formatPrice(1000 - subtotal)} more for free
                        shipping
                      </p>
                    )}
                  </div>

                  <Separator />

                  <div className="flex justify-between font-semibold">
                    <span>Total</span>
                    <span className="text-lg">{formatPrice(total)}</span>
                  </div>

                  {/* Trust Badges */}
                  <div className="pt-4 space-y-2">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <ShieldCheck className="h-4 w-4 text-green-600" />
                      <span>Secure checkout with Razorpay</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Check className="h-4 w-4 text-green-600" />
                      <span>100% authentic products</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Check className="h-4 w-4 text-green-600" />
                      <span>Insured & tracked shipping</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
