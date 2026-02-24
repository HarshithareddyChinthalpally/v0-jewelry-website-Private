/**
 * Admin Settings Page
 * Displays store configuration, business rules, and contact settings.
 */

"use client";

import { useEffect, useState } from "react";
import {
  Store,
  Truck,
  IndianRupee,
  Mail,
  Clock,
  RotateCcw,
  ShieldCheck,
  Info,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { adminApi } from "@/lib/api";
import { BRAND_NAME } from "@/lib/constants";

// ─── types ────────────────────────────────────────────────────────────────────

interface StoreSettings {
  free_shipping_threshold: number;
  standard_shipping_cost: number;
  gst_percentage: number;
  order_cancellation_window_hours: number;
  return_window_days: number;
  min_coupon_order_value: number;
  default_page_size: number;
  max_page_size: number;
  admin_email: string;
  email_from: string;
  environment: string;
  app_version: string;
}

// ─── helpers ──────────────────────────────────────────────────────────────────

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function SettingRow({
  label,
  value,
  unit,
}: {
  label: string;
  value: string | number;
  unit?: string;
}) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-medium text-foreground">
        {value}
        {unit && <span className="ml-1 text-muted-foreground">{unit}</span>}
      </span>
    </div>
  );
}

// ─── component ────────────────────────────────────────────────────────────────

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await adminApi.getSettings();
        if (res?.success && res.data) {
          setSettings(res.data);
        } else {
          setError(true);
        }
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Store configuration and business rules
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-5 w-32 bg-muted rounded" />
              </CardHeader>
              <CardContent className="space-y-3">
                {[...Array(3)].map((_, j) => (
                  <div key={j} className="flex justify-between">
                    <div className="h-4 w-28 bg-muted rounded" />
                    <div className="h-4 w-16 bg-muted rounded" />
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error || !settings) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Settings</h1>
        </div>
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <Info className="h-10 w-10 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              Could not load settings. Check the backend configuration.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Store configuration and business rules
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={
              settings.environment === "production" ? "default" : "secondary"
            }
            className="capitalize"
          >
            {settings.environment}
          </Badge>
          <span className="text-xs text-muted-foreground">
            v{settings.app_version}
          </span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Store Info */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-medium">
              <Store className="h-4 w-4 text-primary" />
              Store Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SettingRow label="Brand Name" value={BRAND_NAME} />
            <Separator />
            <SettingRow
              label="Default Page Size"
              value={settings.default_page_size}
              unit="items"
            />
            <Separator />
            <SettingRow
              label="Max Page Size"
              value={settings.max_page_size}
              unit="items"
            />
          </CardContent>
        </Card>

        {/* Shipping */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-medium">
              <Truck className="h-4 w-4 text-primary" />
              Shipping
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SettingRow
              label="Free Shipping Above"
              value={formatCurrency(settings.free_shipping_threshold)}
            />
            <Separator />
            <SettingRow
              label="Standard Shipping"
              value={formatCurrency(settings.standard_shipping_cost)}
            />
          </CardContent>
        </Card>

        {/* Tax & Pricing */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-medium">
              <IndianRupee className="h-4 w-4 text-primary" />
              Tax & Pricing
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SettingRow
              label="GST Rate"
              value={settings.gst_percentage}
              unit="%"
            />
            <Separator />
            <SettingRow
              label="Min Order for Coupon"
              value={formatCurrency(settings.min_coupon_order_value)}
            />
          </CardContent>
        </Card>

        {/* Order Rules */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-medium">
              <ShieldCheck className="h-4 w-4 text-primary" />
              Order Rules
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SettingRow
              label="Cancellation Window"
              value={settings.order_cancellation_window_hours}
              unit="hours"
            />
            <Separator />
            <SettingRow
              label="Return Window"
              value={settings.return_window_days}
              unit="days"
            />
          </CardContent>
        </Card>

        {/* Email */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-medium">
              <Mail className="h-4 w-4 text-primary" />
              Email Configuration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <SettingRow label="From Address" value={settings.email_from} />
            <Separator />
            <SettingRow label="Admin Email" value={settings.admin_email} />
          </CardContent>
        </Card>

        {/* Security info */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base font-medium">
              <Info className="h-4 w-4 text-primary" />
              Configuration Note
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground leading-relaxed">
              These settings are managed via environment variables on the
              server. To change any value, update the corresponding env var and
              redeploy the backend.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
