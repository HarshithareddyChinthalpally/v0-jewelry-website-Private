"use client";

/**
 * Addresses Page
 * Manages user's saved shipping addresses
 */

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MapPin, Plus, Pencil, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { api, userApi } from "@/lib/api";
import { INDIAN_STATES } from "@/lib/constants";
import type { Address } from "@/lib/types";

// ============================================================================
// VALIDATION
// ============================================================================

type FormErrors = Partial<Record<string, string>>;

function validateAddressForm(formData: {
  fullName: string;
  phone: string;
  houseFlat: string;
  city: string;
  state: string;
  zipCode: string;
}): FormErrors {
  const errors: FormErrors = {};

  if (!formData.fullName.trim()) {
    errors.fullName = "Full name is required";
  } else if (formData.fullName.trim().length < 2) {
    errors.fullName = "Enter at least 2 characters";
  }

  if (!formData.phone.trim()) {
    errors.phone = "Phone number is required";
  } else if (!/^[6-9]\d{9}$/.test(formData.phone.replace(/\s/g, ""))) {
    errors.phone = "Enter a valid 10-digit mobile number starting with 6–9";
  }

  if (!formData.houseFlat.trim()) {
    errors.houseFlat = "House / Flat details are required";
  } else if (formData.houseFlat.trim().length < 3) {
    errors.houseFlat = "Please enter a complete house/flat address";
  }

  if (!formData.city.trim()) {
    errors.city = "City is required";
  }

  if (!formData.state) {
    errors.state = "Please select a state";
  }

  if (!formData.zipCode.trim()) {
    errors.zipCode = "PIN code is required";
  } else if (!/^\d{6}$/.test(formData.zipCode)) {
    errors.zipCode = "Enter a valid 6-digit PIN code";
  }

  return errors;
}

// ============================================================================
// COMPONENT
// ============================================================================

export default function AddressesPage() {
  const { toast } = useToast();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    houseFlat: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    isDefault: false,
  });

  // Field-level errors
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  // Fetch addresses
  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const data = await api.addresses.getAll();
        setAddresses(data);
      } catch (error) {
        console.error("Failed to fetch addresses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAddresses();
  }, []);

  // Handle form field change — clear the error for that field immediately
  const handleChange = (field: string, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  // Reset form and errors
  const resetForm = () => {
    setFormData({
      fullName: "",
      phone: "",
      houseFlat: "",
      street: "",
      city: "",
      state: "",
      zipCode: "",
      isDefault: false,
    });
    setFormErrors({});
    setEditingAddress(null);
  };

  // Handle edit click
  const handleEdit = (address: Address) => {
    setEditingAddress(address);
    setFormData({
      fullName: address.fullName,
      phone: address.phone,
      houseFlat: address.houseFlat,
      street: address.street || "",
      city: address.city,
      state: address.state,
      zipCode: address.zipCode,
      isDefault: address.isDefault,
    });
    setFormErrors({});
    setDialogOpen(true);
  };

  // Handle save
  const handleSave = async () => {
    // Validate before submitting
    const errors = validateAddressForm(formData);
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setSaving(true);
    try {
      if (editingAddress) {
        await userApi.updateAddress(editingAddress.id, formData);
        setAddresses((prev) =>
          prev.map((a) =>
            a.id === editingAddress.id ? { ...a, ...formData } : a
          )
        );
        toast({
          title: "Address updated",
          description: "Your address has been updated successfully",
        });
      } else {
        const response = await userApi.addAddress(formData);
        const newAddress = (response as any).data?.address ?? response.data;
        if (newAddress) {
          setAddresses((prev) => [...prev, newAddress]);
        }
        toast({
          title: "Address saved",
          description: "New address has been added successfully",
        });
      }
      setDialogOpen(false);
      resetForm();
    } catch (error) {
      toast({
        title: "Could not save address",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  // Handle delete
  const handleDelete = async (id: string) => {
    try {
      await userApi.deleteAddress(id);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      toast({
        title: "Address removed",
        description: "The address has been deleted successfully",
      });
    } catch (error) {
      toast({
        title: "Could not delete address",
        description: "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-4 w-32 mb-2" />
              <Skeleton className="h-4 w-24 mb-4" />
              <Skeleton className="h-16 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div>
      {/* Header with Add Button */}
      <div className="mb-6 flex items-center justify-between">
        <p className="text-muted-foreground">
          {addresses.length} saved{" "}
          {addresses.length === 1 ? "address" : "addresses"}
        </p>
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            setDialogOpen(open);
            if (!open) resetForm();
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Address
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif">
                {editingAddress ? "Edit Address" : "Add New Address"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Full Name */}
                <div className="space-y-1.5">
                  <Label htmlFor="fullName">
                    Full Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="fullName"
                    placeholder="e.g. Priya Sharma"
                    value={formData.fullName}
                    onChange={(e) => handleChange("fullName", e.target.value)}
                    className={formErrors.fullName ? "border-destructive" : ""}
                  />
                  {formErrors.fullName && (
                    <p className="text-xs text-destructive">{formErrors.fullName}</p>
                  )}
                </div>

                {/* Phone */}
                <div className="space-y-1.5">
                  <Label htmlFor="phone">
                    Phone <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="10-digit mobile number"
                    value={formData.phone}
                    onChange={(e) =>
                      handleChange(
                        "phone",
                        e.target.value.replace(/\D/g, "").slice(0, 10)
                      )
                    }
                    className={formErrors.phone ? "border-destructive" : ""}
                  />
                  {formErrors.phone && (
                    <p className="text-xs text-destructive">{formErrors.phone}</p>
                  )}
                </div>
              </div>

              {/* House / Flat */}
              <div className="space-y-1.5">
                <Label htmlFor="houseFlat">
                  House / Flat / Building <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="houseFlat"
                  placeholder="e.g. Flat 4B, Sunrise Apartments"
                  value={formData.houseFlat}
                  onChange={(e) => handleChange("houseFlat", e.target.value)}
                  rows={2}
                  className={formErrors.houseFlat ? "border-destructive" : ""}
                />
                {formErrors.houseFlat && (
                  <p className="text-xs text-destructive">{formErrors.houseFlat}</p>
                )}
              </div>

              {/* Street (optional) */}
              <div className="space-y-1.5">
                <Label htmlFor="street">Street / Landmark (Optional)</Label>
                <Input
                  id="street"
                  placeholder="e.g. Near City Mall, MG Road"
                  value={formData.street}
                  onChange={(e) => handleChange("street", e.target.value)}
                />
              </div>

              {/* City / State / PIN */}
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="city">
                    City <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="city"
                    placeholder="e.g. Mumbai"
                    value={formData.city}
                    onChange={(e) => handleChange("city", e.target.value)}
                    className={formErrors.city ? "border-destructive" : ""}
                  />
                  {formErrors.city && (
                    <p className="text-xs text-destructive">{formErrors.city}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="state">
                    State <span className="text-destructive">*</span>
                  </Label>
                  <Select
                    value={formData.state}
                    onValueChange={(value) => handleChange("state", value)}
                  >
                    <SelectTrigger
                      id="state"
                      className={formErrors.state ? "border-destructive" : ""}
                    >
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {INDIAN_STATES.map((state) => (
                        <SelectItem key={state} value={state}>
                          {state}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {formErrors.state && (
                    <p className="text-xs text-destructive">{formErrors.state}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="zipCode">
                    PIN Code <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="zipCode"
                    placeholder="6 digits"
                    value={formData.zipCode}
                    onChange={(e) =>
                      handleChange(
                        "zipCode",
                        e.target.value.replace(/\D/g, "").slice(0, 6)
                      )
                    }
                    maxLength={6}
                    className={formErrors.zipCode ? "border-destructive" : ""}
                  />
                  {formErrors.zipCode && (
                    <p className="text-xs text-destructive">{formErrors.zipCode}</p>
                  )}
                </div>
              </div>

              {/* Default checkbox */}
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isDefault"
                  checked={formData.isDefault}
                  onChange={(e) => handleChange("isDefault", e.target.checked)}
                  className="h-4 w-4 rounded border-border"
                />
                <Label htmlFor="isDefault" className="font-normal">
                  Set as default address
                </Label>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSave} disabled={saving}>
                  {saving ? "Saving…" : "Save Address"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Addresses Grid */}
      {addresses.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="mb-6 rounded-full bg-muted p-6">
            <MapPin className="h-12 w-12 text-muted-foreground" />
          </div>
          <h2 className="font-serif text-xl font-semibold text-foreground">
            No addresses saved
          </h2>
          <p className="mt-2 max-w-md text-muted-foreground">
            Add a shipping address to make checkout faster!
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {addresses.map((address) => (
            <Card key={address.id}>
              <CardContent className="p-4">
                <div className="mb-2 flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-foreground">
                      {address.fullName}
                    </p>
                    {address.isDefault && (
                      <Badge variant="secondary">Default</Badge>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleEdit(address)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive"
                      onClick={() => handleDelete(address.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{address.phone}</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  {address.houseFlat}
                  {address.street && `, ${address.street}`}
                </p>
                <p className="text-sm text-muted-foreground">
                  {address.city}, {address.state} – {address.zipCode}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
