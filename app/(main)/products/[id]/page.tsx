"use client";

/**
 * Product Detail Page
 * Displays full product information with images, pricing, and add to cart
 */

import { useState, useEffect, use } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Heart,
  ShoppingBag,
  Truck,
  RotateCcw,
  Shield,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Share2,
  Check,
} from "lucide-react";
import { useCart } from "@/context/cart-context";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { formatPrice, getDiscountPercentage } from "@/lib/helpers";
import { ProductSection } from "@/components/home/product-section";
import type { Product } from "@/lib/types";

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = use(params);
  const router = useRouter();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const { toast } = useToast();

  // State
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  // Fetch product data
  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const data = await api.products.getById(id);
        setProduct(data);

        // Fetch related products
        if (data.categoryId) {
          const related = await api.products.getAll({
            category: data.categoryId,
            limit: 4,
          });
          setRelatedProducts(related.filter((p: Product) => p.id !== id));
        }
      } catch (error) {
        console.error("Failed to fetch product:", error);
        toast({
          title: "Error",
          description: "Failed to load product details",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, toast]);

  // Load wishlist state for this product when user is authenticated
  useEffect(() => {
    if (!user) {
      setIsWishlisted(false);
      return;
    }
    const checkWishlist = async () => {
      try {
        const res = await api.users.getWishlist();
        const items = res?.data ?? res ?? [];
        setIsWishlisted(Array.isArray(items) && items.some((item: any) => item.productId === id || item.product_id === id));
      } catch {
        // silent — wishlist state defaults to false
      }
    };
    checkWishlist();
  }, [user, id]);

  // Handle add to cart
  const handleAddToCart = async () => {
    if (!product) return;

    setAddingToCart(true);
    try {
      await addToCart({
        productId: product.id,
        name: product.name,
        price: product.discountedPrice || product.price,
        originalPrice: product.discountedPrice ? product.price : undefined,
        image: product.images?.[0] || "/placeholder.svg",
        quantity,
      });
      toast({
        title: "Added to cart",
        description: `${product.name} has been added to your cart`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add item to cart",
        variant: "destructive",
      });
    } finally {
      setAddingToCart(false);
    }
  };

  // Handle wishlist toggle
  const handleWishlistToggle = async () => {
    if (!user) {
      toast({
        title: "Please login",
        description: "You need to login to add items to your wishlist",
      });
      router.push("/login");
      return;
    }

    if (wishlistLoading || !product) return;
    setWishlistLoading(true);

    const wasWishlisted = isWishlisted;
    setIsWishlisted(!wasWishlisted); // optimistic update

    try {
      if (wasWishlisted) {
        await api.users.removeFromWishlist(product.id);
      } else {
        await api.users.addToWishlist(product.id);
      }
      toast({
        title: wasWishlisted ? "Removed from wishlist" : "Added to wishlist",
        description: wasWishlisted
          ? "Item removed from your wishlist"
          : "Item added to your wishlist",
      });
    } catch {
      setIsWishlisted(wasWishlisted); // revert on failure
      toast({
        title: "Error",
        description: "Failed to update wishlist. Please try again.",
        variant: "destructive",
      });
    } finally {
      setWishlistLoading(false);
    }
  };

  // Handle share
  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product?.name,
          text: product?.description,
          url: window.location.href,
        });
      } catch (error) {
        // User cancelled or error
      }
    } else {
      await navigator.clipboard.writeText(window.location.href);
      toast({
        title: "Link copied",
        description: "Product link has been copied to clipboard",
      });
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="space-y-4">
              <Skeleton className="aspect-square w-full rounded-lg" />
              <div className="flex gap-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-20 w-20 rounded-md" />
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <Skeleton className="h-8 w-3/4" />
              <Skeleton className="h-6 w-1/4" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Not found state
  if (!product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background">
        <h1 className="font-serif text-2xl font-semibold text-foreground">
          Product Not Found
        </h1>
        <p className="mt-2 text-muted-foreground">
          The product you are looking for does not exist.
        </p>
        <Button asChild className="mt-6">
          <Link href="/products">Browse Products</Link>
        </Button>
      </div>
    );
  }

  const discount = product.discountedPrice
    ? getDiscountPercentage(product.price, product.discountedPrice)
    : 0;
  const images = product.images?.length ? product.images : ["/placeholder.svg"];

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="border-b border-border bg-card/50">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground">
              Home
            </Link>
            <ChevronRight className="h-4 w-4" />
            <Link href="/products" className="hover:text-foreground">
              Products
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
              <Image
                src={images[selectedImage] || "/placeholder.svg"}
                alt={product.name}
                fill
                className="object-cover"
                priority
              />
              {discount > 0 && (
                <Badge className="absolute left-4 top-4 bg-destructive text-destructive-foreground">
                  {discount}% OFF
                </Badge>
              )}
              {/* Image Navigation */}
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedImage((prev) =>
                        prev === 0 ? images.length - 1 : prev - 1,
                      )
                    }
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 shadow-md transition-colors hover:bg-background"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedImage((prev) =>
                        prev === images.length - 1 ? 0 : prev + 1,
                      )
                    }
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-background/80 p-2 shadow-md transition-colors hover:bg-background"
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail Gallery */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((image, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setSelectedImage(index)}
                    className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-md border-2 transition-colors ${
                      selectedImage === index
                        ? "border-primary"
                        : "border-transparent hover:border-border"
                    }`}
                  >
                    <Image
                      src={image || "/placeholder.svg"}
                      alt={`${product.name} view ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Title and Badge */}
            <div>
              {product.badge && (
                <Badge variant="secondary" className="mb-2 capitalize">
                  {product.badge === "new" ? "New Arrival" : product.badge}
                </Badge>
              )}
              <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {product.name}
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                SKU: {`VJ-${product.id.slice(0, 8).toUpperCase()}`}
              </p>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-foreground">
                {formatPrice(product.discountedPrice || product.price)}
              </span>
              {product.discountedPrice &&
                product.discountedPrice < product.price && (
                  <>
                    <span className="text-lg text-muted-foreground line-through">
                      {formatPrice(product.price)}
                    </span>
                    <Badge variant="destructive">{discount}% OFF</Badge>
                  </>
                )}
            </div>

            {/* Description */}
            <p className="leading-relaxed text-muted-foreground">
              {product.description}
            </p>

            <Separator />

            {/* Quantity Selector */}
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">
                Quantity
              </label>
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-md border border-input">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 text-muted-foreground hover:text-foreground"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[3rem] text-center font-medium">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(product.stock || 10, q + 1))
                    }
                    className="px-3 py-2 text-muted-foreground hover:text-foreground"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                {product.stock && product.stock < 10 && (
                  <span className="text-sm text-destructive">
                    Only {product.stock} left in stock
                  </span>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button
                size="lg"
                className="flex-1"
                onClick={handleAddToCart}
                disabled={addingToCart || product.stock <= 0}
              >
                {addingToCart ? (
                  "Adding..."
                ) : product.stock <= 0 ? (
                  "Out of Stock"
                ) : (
                  <>
                    <ShoppingBag className="mr-2 h-5 w-5" />
                    Add to Cart
                  </>
                )}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleWishlistToggle}
                className={isWishlisted ? "text-destructive" : ""}
              >
                <Heart
                  className={`h-5 w-5 ${isWishlisted ? "fill-current" : ""}`}
                />
              </Button>
              <Button size="lg" variant="outline" onClick={handleShare}>
                <Share2 className="h-5 w-5" />
              </Button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-4 rounded-lg bg-muted/50 p-4">
              <div className="flex flex-col items-center gap-2 text-center">
                <Truck className="h-6 w-6 text-primary" />
                <span className="text-xs text-muted-foreground">
                  Free Shipping
                </span>
              </div>
              <div className="flex flex-col items-center gap-2 text-center">
                <RotateCcw className="h-6 w-6 text-primary" />
                <span className="text-xs text-muted-foreground">
                  Easy Returns
                </span>
              </div>
              <div className="flex flex-col items-center gap-2 text-center">
                <Shield className="h-6 w-6 text-primary" />
                <span className="text-xs text-muted-foreground">
                  Secure Payment
                </span>
              </div>
            </div>

            {/* Product Details Accordion */}
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="details">
                <AccordionTrigger>Product Details</AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li className="flex gap-2">
                      <Check className="h-4 w-4 text-primary" />
                      <span>
                        Material: {product.material || "Gold Plated Brass"}
                      </span>
                    </li>
                    <li className="flex gap-2">
                      <Check className="h-4 w-4 text-primary" />
                      <span>Weight: {product.weight || "15-20 grams"}</span>
                    </li>
                    <li className="flex gap-2">
                      <Check className="h-4 w-4 text-primary" />
                      <span>Color: {product.color || "As shown in image"}</span>
                    </li>
                    {product.size && (
                      <li className="flex gap-2">
                        <Check className="h-4 w-4 text-primary" />
                        <span>Size: {product.size}</span>
                      </li>
                    )}
                  </ul>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="shipping">
                <AccordionTrigger>Shipping & Returns</AccordionTrigger>
                <AccordionContent>
                  <div className="space-y-3 text-sm text-muted-foreground">
                    <p>
                      <strong>Shipping:</strong> Free standard shipping on
                      orders above ₹999. Express delivery available at checkout.
                    </p>
                    <p>
                      <strong>Returns:</strong> Easy 7-day returns. Item must be
                      unused and in original packaging.
                    </p>
                    <p>
                      <strong>Exchange:</strong> Free exchange within 15 days of
                      delivery.
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="care">
                <AccordionTrigger>Care Instructions</AccordionTrigger>
                <AccordionContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>
                      Store in a cool, dry place away from direct sunlight
                    </li>
                    <li>Avoid contact with perfumes, lotions, and water</li>
                    <li>Clean gently with a soft, dry cloth</li>
                    <li>Store separately to prevent scratches</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-16">
            <ProductSection
              title="You May Also Like"
              products={relatedProducts}
              viewAllHref={`/products?category=${product.categoryName}`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
