/**
 * Hero Carousel Component
 * Full-width image carousel for the homepage hero section
 * Features auto-play, navigation dots, and responsive design
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { heroImageUrl } from "@/lib/utils";

// ============================================================================
// SLIDE DATA
// ============================================================================

/** Hero slide configuration */
interface HeroSlide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  ctaText: string;
  ctaLink: string;
  alignment: "left" | "center" | "right";
}

/** Default hero slides */
const defaultSlides: HeroSlide[] = [
  {
    id: 1,
    title: "Wedding Collection",
    subtitle: "Timeless Elegance",
    description: "Discover exquisite bridal jewelry crafted for your special day",
    image: "/hero/wedding-collection.jpg",
    ctaText: "Shop Wedding",
    ctaLink: "/products?occasion=wedding",
    alignment: "left",
  },
  {
    id: 2,
    title: "New Arrivals",
    subtitle: "Fresh Designs",
    description: "Explore our latest collection of handcrafted jewelry pieces",
    image: "/hero/new-arrivals.jpg",
    ctaText: "Explore Now",
    ctaLink: "/products?badge=new",
    alignment: "center",
  },
  {
    id: 3,
    title: "Traditional Collection",
    subtitle: "Heritage Craftsmanship",
    description: "Authentic South Indian jewelry with modern sensibilities",
    image: "/hero/traditional.jpg",
    ctaText: "View Collection",
    ctaLink: "/products?occasion=traditional",
    alignment: "right",
  },
];

// ============================================================================
// COMPONENT PROPS
// ============================================================================

interface HeroCarouselProps {
  /** Custom slides - uses defaults if not provided */
  slides?: HeroSlide[];
  /** Auto-play interval in milliseconds (0 to disable) */
  autoPlayInterval?: number;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

/**
 * HeroCarousel - Full-width hero slider for homepage
 * Features smooth transitions, auto-play, and touch support
 */
export function HeroCarousel({
  slides = defaultSlides,
  autoPlayInterval = 5000,
}: HeroCarouselProps) {
  // Current slide index
  const [currentSlide, setCurrentSlide] = useState(0);
  // Pause auto-play on hover
  const [isPaused, setIsPaused] = useState(false);

  // --------------------------------------------------------------------------
  // NAVIGATION HANDLERS
  // --------------------------------------------------------------------------

  /**
   * Go to next slide
   */
  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  /**
   * Go to previous slide
   */
  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  /**
   * Go to specific slide
   */
  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  // --------------------------------------------------------------------------
  // AUTO-PLAY EFFECT
  // --------------------------------------------------------------------------

  useEffect(() => {
    if (autoPlayInterval <= 0 || isPaused) return;

    const timer = setInterval(nextSlide, autoPlayInterval);
    return () => clearInterval(timer);
  }, [autoPlayInterval, isPaused, nextSlide]);

  // --------------------------------------------------------------------------
  // GET ALIGNMENT CLASSES
  // --------------------------------------------------------------------------

  const getAlignmentClasses = (alignment: HeroSlide["alignment"]) => {
    switch (alignment) {
      case "left":
        return "items-start text-left";
      case "right":
        return "items-end text-right";
      default:
        return "items-center text-center";
    }
  };

  // --------------------------------------------------------------------------
  // RENDER
  // --------------------------------------------------------------------------

  return (
    <section
      className="group relative w-full h-[60vh] md:h-[70vh] lg:h-[80vh] overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Featured collections carousel"
    >
      {/* Slides Container */}
      <div
        className="flex h-full transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {slides.map((slide) => (
          <div
            key={slide.id}
            className="relative w-full h-full flex-shrink-0"
          >
            {/* Background Image */}
            <Image
              src={heroImageUrl(slide.image)}
              alt={slide.title}
              fill
              priority={slide.id === 1}
              className="object-cover"
              sizes="100vw"
            />

            {/* Overlay Gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/20 to-transparent" />

            {/* Content */}
            <div className="absolute inset-0 flex items-end pb-16 md:pb-24 lg:pb-32">
              <div className="container mx-auto px-4">
                <div className={`flex flex-col ${getAlignmentClasses(slide.alignment)} max-w-2xl ${slide.alignment === "right" ? "ml-auto" : slide.alignment === "center" ? "mx-auto" : ""}`}>
                  {/* Subtitle */}
                  <span 
                    className="text-sm md:text-base font-medium text-primary tracking-wider uppercase mb-2 opacity-0 animate-[slideUp_0.6s_ease-out_0.2s_forwards]"
                    key={`subtitle-${currentSlide}`}
                  >
                    {slide.subtitle}
                  </span>

                  {/* Title */}
                  <h2 
                    className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-serif font-semibold text-foreground mb-4 opacity-0 animate-[slideUp_0.6s_ease-out_0.4s_forwards]"
                    key={`title-${currentSlide}`}
                  >
                    {slide.title}
                  </h2>

                  {/* Description */}
                  <p 
                    className="text-base md:text-lg text-muted-foreground mb-6 max-w-md opacity-0 animate-[slideUp_0.6s_ease-out_0.6s_forwards]"
                    key={`desc-${currentSlide}`}
                  >
                    {slide.description}
                  </p>

                  {/* CTA Button */}
                  <div className="opacity-0 animate-[slideUp_0.6s_ease-out_0.8s_forwards]" key={`cta-${currentSlide}`}>
                    <Link href={slide.ctaLink}>
                      <Button size="lg" className="font-medium shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 active:scale-95">
                        {slide.ctaText}
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
        className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-background/80 backdrop-blur-sm text-foreground shadow-lg transition-all duration-300 hover:bg-background hover:scale-110 hover:shadow-xl active:scale-95 opacity-0 group-hover:opacity-100"
        aria-label="Previous slide"
      >
        <ChevronLeft className="h-5 w-5 md:h-6 md:w-6" />
      </button>
      <button
        onClick={nextSlide}
        className="absolute right-4 md:right-6 top-1/2 -translate-y-1/2 p-3 rounded-full bg-background/80 backdrop-blur-sm text-foreground shadow-lg transition-all duration-300 hover:bg-background hover:scale-110 hover:shadow-xl active:scale-95 opacity-0 group-hover:opacity-100"
        aria-label="Next slide"
      >
        <ChevronRight className="h-5 w-5 md:h-6 md:w-6" />
      </button>

      {/* Dots Navigation */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`h-2 rounded-full transition-all duration-300 ${
              index === currentSlide
                ? "w-8 bg-primary"
                : "w-2 bg-foreground/30 hover:bg-foreground/50"
            }`}
            aria-label={`Go to slide ${index + 1}`}
            aria-current={index === currentSlide ? "true" : undefined}
          />
        ))}
      </div>
    </section>
  );
}
