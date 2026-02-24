/**
 * Navigation Bar Component
 * Sticky top navigation with logo, search, categories, and user actions
 * Fully responsive with mobile menu support
 */

"use client";

import React from "react"

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { useCart } from "@/context/cart-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { BRAND_NAME, PRODUCT_CATEGORIES } from "@/lib/constants";
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  ChevronDown,
  LogOut,
  Package,
  MapPin,
  Settings,
} from "lucide-react";

/**
 * Navbar - Main navigation component
 * Includes search, categories dropdown, and user actions
 */
export function Navbar() {
  // State for mobile menu and search
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);

  // Hooks
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const router = useRouter();

  // --------------------------------------------------------------------------
  // SCROLL EFFECT
  // --------------------------------------------------------------------------

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // --------------------------------------------------------------------------
  // SEARCH HANDLER
  // --------------------------------------------------------------------------

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
      setIsSearchOpen(false);
    }
  };

  // --------------------------------------------------------------------------
  // RENDER
  // --------------------------------------------------------------------------

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        isScrolled
          ? "bg-background/95 backdrop-blur-md shadow-sm border-b border-border"
          : "bg-background"
      }`}
    >
      <nav className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Mobile Menu Button */}
          <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
            <SheetTrigger asChild className="lg:hidden">
              <Button variant="ghost" size="icon" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-0">
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              <MobileMenu
                onClose={() => setIsMobileMenuOpen(false)}
                isAuthenticated={isAuthenticated}
                user={user}
                onLogout={logout}
              />
            </SheetContent>
          </Sheet>

          {/* Logo */}
          <Link href="/" className="flex items-center">
            <span className="text-xl lg:text-2xl font-serif font-semibold text-foreground tracking-wide">
              {BRAND_NAME}
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-8">
            {/* Categories Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="text-sm font-medium">
                  Categories
                  <ChevronDown className="ml-1 h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                {PRODUCT_CATEGORIES.map((category) => (
                  <DropdownMenuItem key={category.id} asChild>
                    <Link href={`/products?category=${category.slug}`}>
                      {category.name}
                    </Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Quick Links */}
            <Link
              href="/products?badge=new"
              className="relative text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-300 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full"
            >
              New Arrivals
            </Link>
            <Link
              href="/products?badge=bestseller"
              className="relative text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-300 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full"
            >
              Best Sellers
            </Link>
            <Link
              href="/products?occasion=wedding"
              className="relative text-sm font-medium text-muted-foreground hover:text-foreground transition-all duration-300 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full"
            >
              Wedding
            </Link>
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2 lg:gap-4">
            {/* Search Button (Mobile) / Search Bar (Desktop) */}
            <div className="hidden lg:block">
              <form onSubmit={handleSearch} className="relative">
                <Input
                  type="search"
                  placeholder="Search jewelry..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-64 pl-10 bg-secondary/50 border-0 focus:bg-background focus:ring-1 focus:ring-primary"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              </form>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              aria-label="Search"
            >
              {isSearchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
            </Button>

            {/* Wishlist */}
            <Link href="/account/wishlist">
              <Button variant="ghost" size="icon" aria-label="Wishlist">
                <Heart className="h-5 w-5" />
              </Button>
            </Link>

            {/* Cart */}
            <Link href="/cart" className="relative group/cart">
              <Button variant="ghost" size="icon" aria-label="Shopping cart" className="transition-transform duration-300 hover:scale-110 active:scale-95">
                <ShoppingBag className="h-5 w-5 transition-all duration-300 group-hover/cart:text-primary" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-semibold shadow-md animate-in zoom-in-50 duration-300">
                    {itemCount > 9 ? "9+" : itemCount}
                  </span>
                )}
              </Button>
            </Link>

            {/* User Menu */}
            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label="User menu">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-3 py-2">
                    <p className="text-sm font-medium text-foreground">
                      {user?.name}
                    </p>
                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/account">
                      <User className="mr-2 h-4 w-4" />
                      My Account
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/account/orders">
                      <Package className="mr-2 h-4 w-4" />
                      My Orders
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/account/addresses">
                      <MapPin className="mr-2 h-4 w-4" />
                      Addresses
                    </Link>
                  </DropdownMenuItem>
                  {user?.isAdmin && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/admin">
                          <Settings className="mr-2 h-4 w-4" />
                          Admin Panel
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                {/* Desktop: Show Sign In / Sign Up button */}
                <Link href="/login" className="hidden sm:block">
                  <Button size="sm" className="transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 active:scale-95">
                    Sign In / Sign Up
                  </Button>
                </Link>
                {/* Mobile: Show user icon that links to login */}
                <Link href="/login" className="sm:hidden">
                  <Button variant="ghost" size="icon" aria-label="Login" className="transition-transform duration-300 hover:scale-110 active:scale-95">
                    <User className="h-5 w-5" />
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Search Bar */}
        {isSearchOpen && (
          <div className="lg:hidden pb-4">
            <form onSubmit={handleSearch} className="relative">
              <Input
                type="search"
                placeholder="Search jewelry..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 bg-secondary/50 border-0 focus:bg-background focus:ring-1 focus:ring-primary"
                autoFocus
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            </form>
          </div>
        )}
      </nav>
    </header>
  );
}

// ============================================================================
// MOBILE MENU COMPONENT
// ============================================================================

interface MobileMenuProps {
  onClose: () => void;
  isAuthenticated: boolean;
  user: { firstName?: string; lastName?: string; email?: string; isAdmin?: boolean } | null;
  onLogout: () => void;
}

/**
 * MobileMenu - Slide-out navigation for mobile devices
 */
function MobileMenu({ onClose, isAuthenticated, user, onLogout }: MobileMenuProps) {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border">
        <span className="text-xl font-serif font-semibold text-foreground">
          {BRAND_NAME}
        </span>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Categories */}
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Categories
          </h3>
          <div className="space-y-1">
            {PRODUCT_CATEGORIES.map((category) => (
              <Link
                key={category.id}
                href={`/products?category=${category.slug}`}
                onClick={onClose}
                className="block py-2 text-sm text-foreground hover:text-primary transition-colors"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Collections
          </h3>
          <div className="space-y-1">
            <Link
              href="/products?badge=new"
              onClick={onClose}
              className="block py-2 text-sm text-foreground hover:text-primary transition-colors"
            >
              New Arrivals
            </Link>
            <Link
              href="/products?badge=bestseller"
              onClick={onClose}
              className="block py-2 text-sm text-foreground hover:text-primary transition-colors"
            >
              Best Sellers
            </Link>
            <Link
              href="/products?badge=trending"
              onClick={onClose}
              className="block py-2 text-sm text-foreground hover:text-primary transition-colors"
            >
              Trending
            </Link>
            <Link
              href="/products?occasion=wedding"
              onClick={onClose}
              className="block py-2 text-sm text-foreground hover:text-primary transition-colors"
            >
              Wedding Collection
            </Link>
          </div>
        </div>

        {/* Account Links */}
        {isAuthenticated && (
          <div className="mb-6">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              My Account
            </h3>
            <div className="space-y-1">
              <Link
                href="/account"
                onClick={onClose}
                className="block py-2 text-sm text-foreground hover:text-primary transition-colors"
              >
                Profile
              </Link>
              <Link
                href="/account/orders"
                onClick={onClose}
                className="block py-2 text-sm text-foreground hover:text-primary transition-colors"
              >
                My Orders
              </Link>
              <Link
                href="/account/wishlist"
                onClick={onClose}
                className="block py-2 text-sm text-foreground hover:text-primary transition-colors"
              >
                Wishlist
              </Link>
              <Link
                href="/account/addresses"
                onClick={onClose}
                className="block py-2 text-sm text-foreground hover:text-primary transition-colors"
              >
                Addresses
              </Link>
              {user?.isAdmin && (
                <Link
                  href="/admin"
                  onClick={onClose}
                  className="block py-2 text-sm text-foreground hover:text-primary transition-colors"
                >
                  Admin Panel
                </Link>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        {isAuthenticated ? (
          <div>
            <p className="text-sm text-muted-foreground mb-3">
              Signed in as {user?.email}
            </p>
            <Button
              variant="outline"
              className="w-full bg-transparent"
              onClick={() => {
                onLogout();
                onClose();
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        ) : (
          <Link href="/login" onClick={onClose}>
            <Button className="w-full">Sign In / Sign Up</Button>
          </Link>
        )}
      </div>
    </div>
  );
}
