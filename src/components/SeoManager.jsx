import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const DEFAULT_SITE_NAME = "Pizza Shop";
const DEFAULT_DESCRIPTION =
  "Discover handcrafted pizzas, quick delivery, and easy online ordering from Pizza Shop.";
const DEFAULT_IMAGE = "/logo.png";
const DEFAULT_KEYWORDS =
  "pizza shop, online pizza order, pizza delivery, fresh pizza, italian food";
const PLACEHOLDER_DOMAIN = "https://www.your-pizza-shop.com";

const routeSeo = [
  {
    match: (pathname) => pathname === "/",
    title: "Pizza Shop | Fresh Pizza Delivered Fast",
    description:
      "Order handcrafted pizzas, sides, and drinks from Pizza Shop with a smooth, mobile-friendly checkout experience.",
    keywords:
      "pizza shop home, pizza delivery, fresh pizza near me, online pizza ordering",
  },
  {
    match: (pathname) => pathname === "/about",
    title: "About Pizza Shop | Fresh Ingredients, Better Pizza",
    description:
      "Learn how Pizza Shop brings together fresh ingredients, reliable delivery, and a crave-worthy menu for every order.",
  },
  {
    match: (pathname) => pathname === "/menu",
    title: "Pizza Menu | Signature Pizzas, Sides and More",
    description:
      "Browse the Pizza Shop menu to find signature pizzas, customer favorites, and add-ons ready for delivery or pickup.",
  },
  {
    match: (pathname) => pathname.startsWith("/product/"),
    title: "Pizza Details | Build Your Perfect Order",
    description:
      "Explore pizza ingredients, pricing, and options before adding your favorites to the cart.",
  },
  {
    match: (pathname) => pathname === "/login",
    title: "Login | Pizza Shop",
    description:
      "Sign in to Pizza Shop to track orders and speed through checkout.",
    robots: "noindex, nofollow",
  },
  {
    match: (pathname) => pathname === "/signup",
    title: "Create Account | Pizza Shop",
    description:
      "Create your Pizza Shop account to save time at checkout and keep track of recent orders.",
    robots: "noindex, nofollow",
  },
  {
    match: (pathname) => pathname === "/forgot-password",
    title: "Recover Account | Pizza Shop",
    description: "Reset your Pizza Shop account access securely.",
    robots: "noindex, nofollow",
  },
  {
    match: (pathname) => pathname.startsWith("/reset-password/"),
    title: "Reset Password | Pizza Shop",
    description: "Choose a new password for your Pizza Shop account.",
    robots: "noindex, nofollow",
  },
  {
    match: (pathname) => pathname === "/cart",
    title: "Your Cart | Pizza Shop",
    description:
      "Review your selected pizzas, customize quantities, and continue to checkout.",
    robots: "noindex, nofollow",
  },
  {
    match: (pathname) => pathname === "/checkout",
    title: "Checkout | Pizza Shop",
    description:
      "Complete your Pizza Shop order securely and confirm delivery details.",
    robots: "noindex, nofollow",
  },
  {
    match: (pathname) => pathname === "/orders",
    title: "My Orders | Pizza Shop",
    description: "View your recent Pizza Shop orders and order history.",
    robots: "noindex, nofollow",
  },
  {
    match: (pathname) => pathname === "/track-order",
    title: "Track Order | Pizza Shop",
    description: "Follow your order status in real time with Pizza Shop.",
    robots: "noindex, nofollow",
  },
  {
    match: (pathname) => pathname === "/order-delivered",
    title: "Order Delivered | Pizza Shop",
    description: "Your Pizza Shop order has arrived.",
    robots: "noindex, nofollow",
  },
  {
    match: (pathname) =>
      pathname.startsWith("/admin") || pathname.startsWith("/delivery"),
    title: "Dashboard | Pizza Shop",
    description: "Operational dashboard for Pizza Shop staff.",
    robots: "noindex, nofollow",
  },
];

const getSeoConfig = (pathname) => {
  const matched = routeSeo.find((item) => item.match(pathname));

  if (matched) {
    return matched;
  }

  return {
    title: "Page Not Found | Pizza Shop",
    description:
      "The page you are looking for could not be found. Return to Pizza Shop and continue browsing the menu.",
    robots: "noindex, nofollow",
  };
};

const ensureMetaTag = (attribute, value) => {
  let tag = document.head.querySelector(`meta[${attribute}="${value}"]`);

  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attribute, value);
    document.head.appendChild(tag);
  }

  return tag;
};

const ensureLinkTag = (rel) => {
  let tag = document.head.querySelector(`link[rel="${rel}"]`);

  if (!tag) {
    tag = document.createElement("link");
    tag.setAttribute("rel", rel);
    document.head.appendChild(tag);
  }

  return tag;
};

const ensureJsonLdTag = () => {
  let tag = document.getElementById("seo-json-ld");

  if (!tag) {
    tag = document.createElement("script");
    tag.type = "application/ld+json";
    tag.id = "seo-json-ld";
    document.head.appendChild(tag);
  }

  return tag;
};

function SeoManager() {
  const location = useLocation();

  useEffect(() => {
    const { pathname } = location;
    const config = getSeoConfig(pathname);
    const origin =
      window.location.origin.includes("localhost") ||
      window.location.origin.includes("127.0.0.1")
        ? PLACEHOLDER_DOMAIN
        : window.location.origin;
    const pageUrl = `${origin}${pathname}`;
    const pageTitle = config.title || `${DEFAULT_SITE_NAME} | Order Online`;
    const pageDescription = config.description || DEFAULT_DESCRIPTION;
    const pageRobots = config.robots || "index, follow";
    const pageKeywords = config.keywords || DEFAULT_KEYWORDS;

    document.title = pageTitle;

    ensureMetaTag("name", "description").setAttribute(
      "content",
      pageDescription,
    );
    ensureMetaTag("name", "keywords").setAttribute("content", pageKeywords);
    ensureMetaTag("name", "robots").setAttribute("content", pageRobots);
    ensureMetaTag("name", "theme-color").setAttribute("content", "#111827");

    ensureMetaTag("property", "og:type").setAttribute("content", "website");
    ensureMetaTag("property", "og:site_name").setAttribute(
      "content",
      DEFAULT_SITE_NAME,
    );
    ensureMetaTag("property", "og:title").setAttribute("content", pageTitle);
    ensureMetaTag("property", "og:description").setAttribute(
      "content",
      pageDescription,
    );
    ensureMetaTag("property", "og:url").setAttribute("content", pageUrl);
    ensureMetaTag("property", "og:image").setAttribute(
      "content",
      `${origin}${DEFAULT_IMAGE}`,
    );

    ensureMetaTag("name", "twitter:card").setAttribute(
      "content",
      "summary_large_image",
    );
    ensureMetaTag("name", "twitter:title").setAttribute("content", pageTitle);
    ensureMetaTag("name", "twitter:description").setAttribute(
      "content",
      pageDescription,
    );
    ensureMetaTag("name", "twitter:image").setAttribute(
      "content",
      `${origin}${DEFAULT_IMAGE}`,
    );

    ensureLinkTag("canonical").setAttribute("href", pageUrl);

    ensureJsonLdTag().textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Restaurant",
      name: DEFAULT_SITE_NAME,
      url: origin,
      image: `${origin}${DEFAULT_IMAGE}`,
      servesCuisine: ["Pizza", "Italian"],
      priceRange: "$$",
      description: DEFAULT_DESCRIPTION,
      hasMenu: `${origin}/menu`,
    });
  }, [location]);

  return null;
}

export default SeoManager;
