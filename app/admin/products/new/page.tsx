/**
 * Add New Product Page
 * Form for creating new jewelry products with image upload
 */

"use client";

import React, { useRef } from "react";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, X, Plus, ImageIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import {
  PRODUCT_CATEGORIES,
  MATERIALS,
  COLORS,
  OCCASIONS,
} from "@/lib/constants";

/** Product form state */
interface ProductForm {
  name: string;
  description: string;
  price: string;
  discountedPrice: string;
  category: string;
  material: string;
  color: string;
  size: string;
  weight: string;
  stock: string;
  occasion: string;
  isNew: boolean;
  isFeatured: boolean;
}

/** Image entry: either a local file or an already-uploaded URL */
interface ImageEntry {
  file?: File;
  preview: string; // object URL for local files, or the cloudinary URL
}

const initialFormState: ProductForm = {
  name: "",
  description: "",
  price: "",
  discountedPrice: "",
  category: "",
  material: "",
  color: "",
  size: "",
  weight: "",
  stock: "",
  occasion: "",
  isNew: true,
  isFeatured: false,
};

export default function AddProductPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState<ProductForm>(initialFormState);
  const [images, setImages] = useState<ImageEntry[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /** Update form field */
  const updateField = (
    field: keyof ProductForm,
    value: string | boolean,
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  /** Handle file selection */
  const handleImageAdd = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newEntries: ImageEntry[] = Array.from(files).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...newEntries]);

    // Reset input so the same file can be re-selected
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  /** Remove image and revoke object URL */
  const removeImage = (index: number) => {
    setImages((prev) => {
      const removed = prev[index];
      if (removed?.file) URL.revokeObjectURL(removed.preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  /** Handle form submission: create product then upload images */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!form.name || !form.price || !form.category || !form.stock) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please fill in all required fields.",
      });
      return;
    }

    if (images.length === 0) {
      toast({
        variant: "destructive",
        title: "Validation Error",
        description: "Please add at least one product image.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { adminApi } = await import("@/lib/api");

      // Step 1: Create the product
      const productRes = await adminApi.products.createProduct({
        name: form.name,
        description: form.description,
        price: parseFloat(form.price),
        discounted_price: form.discountedPrice ? parseFloat(form.discountedPrice) : undefined,
        category_id: form.category,
        material: form.material || undefined,
        color: form.color || undefined,
        size: form.size || undefined,
        weight: form.weight || undefined,
        stock: parseInt(form.stock, 10),
        occasion: form.occasion || undefined,
        is_new: form.isNew,
        is_featured: form.isFeatured,
      } as any);

      const productId = (productRes as any)?.data?.product?.id;
      if (!productId) throw new Error("Product created but no ID returned");

      // Step 2: Upload images to Cloudinary via backend
      const formData = new FormData();
      for (const img of images) {
        if (img.file) formData.append("files", img.file);
      }

      await adminApi.products.uploadImages(productId, formData);

      toast({
        title: "Product Created",
        description: `${form.name} has been added with ${images.length} image(s).`,
      });

      router.push("/admin/products");
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: error?.response?.data?.detail || "Failed to create product. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/products">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="font-serif text-2xl font-semibold text-foreground">
            Add New Product
          </h1>
          <p className="text-sm text-muted-foreground">
            Create a new jewelry product for your store
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main product info */}
          <div className="space-y-6 lg:col-span-2">
            {/* Basic information */}
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">
                    Product Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    placeholder="e.g., Traditional Gold Plated Jhumka Earrings"
                    value={form.name}
                    onChange={(e) => updateField("name", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe the product, its features, and styling tips..."
                    rows={5}
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="category">
                      Category <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={form.category}
                      onValueChange={(value) => updateField("category", value)}
                    >
                      <SelectTrigger id="category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {PRODUCT_CATEGORIES.map((cat) => (
                          <SelectItem key={cat.id} value={cat.slug}>
                            {cat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="occasion">Occasion</Label>
                    <Select
                      value={form.occasion}
                      onValueChange={(value) => updateField("occasion", value)}
                    >
                      <SelectTrigger id="occasion">
                        <SelectValue placeholder="Select occasion" />
                      </SelectTrigger>
                      <SelectContent>
                        {OCCASIONS.map((occ) => (
                          <SelectItem key={occ.id} value={occ.id}>
                            {occ.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pricing */}
            <Card>
              <CardHeader>
                <CardTitle>Pricing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="price">
                      Original Price (INR){" "}
                      <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="price"
                      type="number"
                      placeholder="1999"
                      value={form.price}
                      onChange={(e) => updateField("price", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="discountedPrice">Sale Price (INR)</Label>
                    <Input
                      id="discountedPrice"
                      type="number"
                      placeholder="1499"
                      value={form.discountedPrice}
                      onChange={(e) =>
                        updateField("discountedPrice", e.target.value)
                      }
                    />
                    <p className="text-xs text-muted-foreground">
                      Leave empty if not on sale
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Product details */}
            <Card>
              <CardHeader>
                <CardTitle>Product Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="material">Material</Label>
                    <Select
                      value={form.material}
                      onValueChange={(value) => updateField("material", value)}
                    >
                      <SelectTrigger id="material">
                        <SelectValue placeholder="Select material" />
                      </SelectTrigger>
                      <SelectContent>
                        {MATERIALS.map((mat) => (
                          <SelectItem key={mat.id} value={mat.id}>
                            {mat.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="color">Color</Label>
                    <Select
                      value={form.color}
                      onValueChange={(value) => updateField("color", value)}
                    >
                      <SelectTrigger id="color">
                        <SelectValue placeholder="Select color" />
                      </SelectTrigger>
                      <SelectContent>
                        {COLORS.map((color) => (
                          <SelectItem key={color.id} value={color.id}>
                            <div className="flex items-center gap-2">
                              <div
                                className="h-4 w-4 rounded-full border border-border"
                                style={{ backgroundColor: color.hex }}
                              />
                              {color.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="size">Size</Label>
                    <Input
                      id="size"
                      placeholder="e.g., 2.5 inches"
                      value={form.size}
                      onChange={(e) => updateField("size", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="weight">Weight</Label>
                    <Input
                      id="weight"
                      placeholder="e.g., 18 grams"
                      value={form.weight}
                      onChange={(e) => updateField("weight", e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="stock">
                      Stock <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="stock"
                      type="number"
                      placeholder="20"
                      value={form.stock}
                      onChange={(e) => updateField("stock", e.target.value)}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Product images */}
            <Card>
              <CardHeader>
                <CardTitle>
                  Product Images <span className="text-destructive">*</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={handleImageAdd}
                />

                {/* Image preview grid */}
                {images.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {images.map((img, index) => (
                      <div
                        key={index}
                        className="relative aspect-square overflow-hidden rounded-lg border border-border"
                      >
                        <Image
                          src={img.preview}
                          alt={`Product image ${index + 1}`}
                          fill
                          className="object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute right-1 top-1 rounded-full bg-destructive p-1 text-destructive-foreground shadow-sm"
                        >
                          <X className="h-3 w-3" />
                        </button>
                        {index === 0 && (
                          <span className="absolute bottom-1 left-1 rounded bg-primary px-1.5 py-0.5 text-xs text-primary-foreground">
                            Main
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload button */}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border p-6 text-center transition-colors hover:border-primary hover:bg-muted/50"
                >
                  {images.length === 0 ? (
                    <>
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                        <ImageIcon className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          Upload product images
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Click to select files (JPG, PNG, WebP)
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <Plus className="h-5 w-5 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        Add more images
                      </span>
                    </>
                  )}
                </button>

                <p className="text-xs text-muted-foreground">
                  First image will be used as the main product image.
                  Recommended size: 800x800px
                </p>
              </CardContent>
            </Card>

            {/* Product status */}
            <Card>
              <CardHeader>
                <CardTitle>Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="isNew">Mark as New</Label>
                    <p className="text-xs text-muted-foreground">
                      Show &quot;New&quot; badge on product
                    </p>
                  </div>
                  <Switch
                    id="isNew"
                    checked={form.isNew}
                    onCheckedChange={(checked) => updateField("isNew", checked)}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="isFeatured">Featured Product</Label>
                    <p className="text-xs text-muted-foreground">
                      Show on homepage featured section
                    </p>
                  </div>
                  <Switch
                    id="isFeatured"
                    checked={form.isFeatured}
                    onCheckedChange={(checked) =>
                      updateField("isFeatured", checked)
                    }
                  />
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex flex-col gap-2">
              <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Product
                  </>
                )}
              </Button>
              <Link href="/admin/products" className="w-full">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full bg-transparent"
                >
                  Cancel
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
