import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Box,
  Rating,
  Chip,
  Avatar,
  Paper,
  Fab,
  Badge,
  Skeleton,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
} from "@mui/material";
import {
  ShoppingCart,
  LocationOn,
  Star,
  Whatshot,
  LocalOffer,
  DeliveryDining,
  Agriculture,
  CleaningServices,
  ShoppingBag,
  Instagram,
  Close,
  PlayCircle,
  ArrowForward,
  LocalPizza,
  Verified,
  FlashOn,
} from "@mui/icons-material";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation, EffectFade } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import "swiper/css/effect-fade";
import API_URL from "../config/api";

/* ════════════════════════════════════════════════
   GLOBAL STYLES — injected once
════════════════════════════════════════════════ */
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600;1,700&family=Outfit:wght@300;400;500;600;700&display=swap');

  :root {
    --red:       #e8291c;
    --red-deep:  #9b1a11;
    --red-glow:  rgba(232,41,28,0.22);
    --gold:      #f4a200;
    --gold-lt:   #fef3c7;
    --charcoal:  #180d04;
    --smoke:     #f7f1eb;
    --white:     #ffffff;
    --radius-lg: 24px;
    --radius-xl: 40px;
    --font-display: 'Cormorant Garamond', serif;
    --font-body:    'Outfit', sans-serif;
  }

  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: var(--font-body); background: var(--smoke); }

  /* ── Marquee strip ── */
  .marquee-track { overflow: hidden; }
  .marquee-inner {
    display: flex; gap: 48px; width: max-content;
    animation: marquee 22s linear infinite;
  }
  @keyframes marquee { to { transform: translateX(-50%); } }

  /* ── Hero ── */
  .hero-wrap {
    position: relative;
    min-height: 100svh;
    display: flex; flex-direction: column;
    background: var(--charcoal);
    overflow: hidden;
  }
  .hero-bg-circle {
    position: absolute; border-radius: 50%;
    background: radial-gradient(circle, var(--red) 0%, transparent 70%);
    pointer-events: none;
    animation: breathe 6s ease-in-out infinite;
  }
  @keyframes breathe {
    0%,100% { transform: scale(1); opacity: 0.35; }
    50%      { transform: scale(1.18); opacity: 0.55; }
  }
  .hero-grid-lines {
    position: absolute; inset: 0; pointer-events: none;
    background-image:
      linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px);
    background-size: 60px 60px;
  }
  .hero-emoji {
    font-size: clamp(80px, 14vw, 160px);
    line-height: 1;
    display: block;
    animation: heroSpin 12s linear infinite;
    filter: drop-shadow(0 0 60px rgba(232,41,28,0.7));
  }
  @keyframes heroSpin {
    0%   { transform: rotate(-6deg) scale(1); }
    25%  { transform: rotate(4deg)  scale(1.04); }
    50%  { transform: rotate(-3deg) scale(1); }
    75%  { transform: rotate(5deg)  scale(1.03); }
    100% { transform: rotate(-6deg) scale(1); }
  }
  .hero-title {
    font-family: var(--font-display);
    font-weight: 700;
    color: var(--white);
    line-height: 1.0;
    letter-spacing: -1px;
  }
  .hero-title em { color: var(--gold); font-style: italic; }
  .hero-sub {
    color: rgba(255,255,255,0.5);
    font-family: var(--font-body);
    font-weight: 300;
    letter-spacing: 3px;
    text-transform: uppercase;
    font-size: 13px;
  }
  .hero-cta {
    display: inline-flex; align-items: center; gap: 10px;
    background: var(--red);
    color: #fff !important;
    font-family: var(--font-body) !important;
    font-weight: 700 !important;
    font-size: 15px !important;
    padding: 16px 36px !important;
    border-radius: 60px !important;
    border: none !important;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(.34,1.56,.64,1) !important;
    box-shadow: 0 8px 32px var(--red-glow) !important;
    text-transform: none !important;
  }
  .hero-cta:hover {
    background: #fff !important;
    color: var(--red) !important;
    transform: translateY(-3px) scale(1.05) !important;
    box-shadow: 0 14px 48px rgba(232,41,28,0.3) !important;
  }
  .hero-ghost {
    display: inline-flex; align-items: center; gap: 8px;
    border: 2px solid rgba(255,255,255,0.25) !important;
    color: rgba(255,255,255,0.75) !important;
    font-family: var(--font-body) !important;
    font-weight: 500 !important;
    font-size: 14px !important;
    padding: 14px 28px !important;
    border-radius: 60px !important;
    background: transparent !important;
    cursor: pointer;
    transition: all 0.25s ease !important;
    text-transform: none !important;
  }
  .hero-ghost:hover {
    border-color: var(--gold) !important;
    color: var(--gold) !important;
  }
  .live-badge {
    display: flex; align-items: center; gap: 8px;
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.12);
    backdrop-filter: blur(8px);
    border-radius: 40px;
    padding: 8px 18px;
    width: fit-content;
  }
  .live-dot {
    width: 8px; height: 8px; border-radius: 50%;
    background: #22c55e;
    animation: livePulse 1.5s ease-in-out infinite;
  }
  @keyframes livePulse {
    0%,100% { box-shadow: 0 0 0 0 rgba(34,197,94,0.6); }
    50%      { box-shadow: 0 0 0 6px rgba(34,197,94,0); }
  }

  /* ── Section label ── */
  .section-label {
    font-family: var(--font-display);
    font-size: clamp(30px, 5vw, 54px);
    font-weight: 700;
    color: var(--charcoal);
    line-height: 1.1;
  }
  .section-label em { color: var(--red); font-style: italic; }
  .section-eyebrow {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 3px;
    text-transform: uppercase;
    color: var(--red);
    margin-bottom: 6px;
  }

  /* ── Product card ── */
  .p-card {
    border-radius: var(--radius-lg) !important;
    overflow: hidden !important;
    background: #fff !important;
    box-shadow: 0 2px 20px rgba(0,0,0,0.06) !important;
    transition: transform 0.35s cubic-bezier(.34,1.56,.64,1),
                box-shadow 0.3s ease !important;
    cursor: pointer;
    animation: riseIn 0.5s both;
  }
  .p-card:hover {
    transform: translateY(-10px) scale(1.02) !important;
    box-shadow: 0 20px 56px rgba(232,41,28,0.15) !important;
  }
  @keyframes riseIn {
    from { opacity:0; transform: translateY(32px); }
    to   { opacity:1; transform: translateY(0); }
  }
  .p-card:nth-child(1) { animation-delay: 0.05s; }
  .p-card:nth-child(2) { animation-delay: 0.12s; }
  .p-card:nth-child(3) { animation-delay: 0.19s; }
  .p-card:nth-child(4) { animation-delay: 0.26s; }

  .p-card-img {
    position: relative; overflow: hidden;
    background: linear-gradient(135deg, #fff5ee, #fde8d0);
  }
  .p-card-img img {
    width: 100%; height: 200px; object-fit: cover;
    transition: transform 0.5s ease;
  }
  .p-card:hover .p-card-img img { transform: scale(1.1); }
  .p-card-img-emoji {
    height: 200px;
    display: flex; align-items: center; justify-content: center;
    font-size: 72px;
  }

  /* ── Offer card ── */
  .offer-card {
    border-radius: var(--radius-lg) !important;
    overflow: hidden;
    cursor: pointer;
    transition: transform 0.3s cubic-bezier(.34,1.56,.64,1) !important;
    position: relative;
  }
  .offer-card:hover { transform: translateY(-6px) scale(1.02) !important; }
  .offer-card::after {
    content: '';
    position: absolute; top: -40px; right: -40px;
    width: 140px; height: 140px; border-radius: 50%;
    background: rgba(255,255,255,0.08);
    pointer-events: none;
  }

  /* ── Why card ── */
  .why-card {
    border-radius: var(--radius-lg) !important;
    background: #fff !important;
    padding: 32px 24px !important;
    text-align: center;
    transition: transform 0.3s cubic-bezier(.34,1.56,.64,1),
                box-shadow 0.3s ease !important;
    box-shadow: 0 2px 16px rgba(0,0,0,0.05) !important;
  }
  .why-card:hover {
    transform: translateY(-6px) !important;
    box-shadow: 0 12px 40px rgba(0,0,0,0.1) !important;
  }

  /* ── Review card ── */
  .review-card {
    border-radius: var(--radius-lg) !important;
    background: #fff !important;
    padding: 28px !important;
    position: relative;
    overflow: hidden;
    transition: transform 0.3s ease, box-shadow 0.3s ease !important;
    box-shadow: 0 2px 16px rgba(0,0,0,0.05) !important;
  }
  .review-card:hover {
    transform: translateY(-4px) !important;
    box-shadow: 0 10px 36px rgba(0,0,0,0.1) !important;
  }
  .review-card::before {
    content: '"';
    font-family: var(--font-display);
    font-size: 120px;
    color: rgba(232,41,28,0.07);
    position: absolute;
    top: -10px; left: 16px;
    line-height: 1;
    pointer-events: none;
  }

  /* ── Combo card ── */
  .combo-card {
    border-radius: var(--radius-lg) !important;
    background: var(--charcoal) !important;
    overflow: hidden !important;
    transition: transform 0.3s cubic-bezier(.34,1.56,.64,1),
                box-shadow 0.3s ease !important;
    box-shadow: 0 4px 24px rgba(0,0,0,0.18) !important;
    cursor: pointer;
  }
  .combo-card:hover {
    transform: translateY(-8px) scale(1.02) !important;
    box-shadow: 0 18px 56px rgba(0,0,0,0.28) !important;
  }

  /* ── Quick filter ── */
  .qf-btn {
    border-radius: 60px !important;
    font-weight: 600 !important;
    font-family: var(--font-body) !important;
    font-size: 14px !important;
    padding: 12px 24px !important;
    transition: all 0.25s cubic-bezier(.34,1.56,.64,1) !important;
    text-transform: none !important;
    border: 2px solid #e5e7eb !important;
    background: #fff !important;
    color: #374151 !important;
  }
  .qf-btn:hover {
    border-color: var(--red) !important;
    color: var(--red) !important;
    background: #fff5f5 !important;
    transform: translateY(-3px) scale(1.05) !important;
    box-shadow: 0 6px 20px var(--red-glow) !important;
  }

  /* ── Cart FAB ── */
  .cart-fab {
    position: fixed !important;
    bottom: 28px !important; right: 28px !important;
    z-index: 1200 !important;
    background: var(--charcoal) !important;
    color: #fff !important;
    border-radius: 60px !important;
    padding: 14px 28px !important;
    font-weight: 700 !important;
    font-family: var(--font-body) !important;
    gap: 8px !important;
    box-shadow: 0 8px 32px rgba(0,0,0,0.3) !important;
    transition: all 0.3s cubic-bezier(.34,1.56,.64,1) !important;
  }
  .cart-fab:hover {
    background: var(--red) !important;
    transform: translateY(-3px) scale(1.05) !important;
    box-shadow: 0 14px 40px var(--red-glow) !important;
  }

  /* ── Discount banner ── */
  .disc-banner {
    background: linear-gradient(90deg, var(--charcoal) 0%, #3a1408 50%, var(--charcoal) 100%);
    padding: 14px 24px;
    display: flex; align-items: center; justify-content: center;
    gap: 16px; flex-wrap: wrap;
    text-align: center;
  }

  /* ── Scroll reveal ── */
  .sr { opacity: 0; transform: translateY(30px); transition: opacity 0.6s ease, transform 0.6s ease; }
  .sr.vis { opacity: 1; transform: none; }

  /* ── Add btn ── */
  .add-btn {
    background: var(--red) !important;
    color: #fff !important;
    border-radius: 10px !important;
    font-weight: 700 !important;
    font-size: 13px !important;
    padding: 8px 18px !important;
    transition: all 0.25s cubic-bezier(.34,1.56,.64,1) !important;
    box-shadow: 0 4px 14px var(--red-glow) !important;
    text-transform: none !important;
  }
  .add-btn:hover {
    background: var(--red-deep) !important;
    transform: scale(1.07) !important;
    box-shadow: 0 8px 24px rgba(232,41,28,0.35) !important;
  }

  /* ── Delivery section ── */
  .delivery-section {
    background: linear-gradient(135deg, var(--charcoal) 0%, #3a1408 100%);
    border-radius: var(--radius-xl);
    padding: 64px 40px;
    text-align: center;
    position: relative; overflow: hidden;
  }
  .delivery-section::before {
    content: '🍕';
    position: absolute; font-size: 240px;
    opacity: 0.05; right: -40px; bottom: -40px;
    transform: rotate(-20deg);
    pointer-events: none;
  }

  /* ── Swiper overrides ── */
  .swiper-pagination-bullet { background: rgba(255,255,255,0.5) !important; }
  .swiper-pagination-bullet-active { background: var(--gold) !important; width: 20px !important; border-radius: 4px !important; }

  /* ── Reel card ── */
  .reel-card {
    border-radius: var(--radius-lg) !important;
    overflow: hidden;
    cursor: pointer;
    position: relative;
    transition: transform 0.3s cubic-bezier(.34,1.56,.64,1) !important;
    box-shadow: 0 4px 24px rgba(0,0,0,0.12) !important;
  }
  .reel-card:hover { transform: scale(1.05) !important; }
`;

/* ════════════════════════════════════════════════
   DEFAULT DATA
════════════════════════════════════════════════ */
const getDefaultHomeData = () => ({
  heroSlides: [
    {
      title: "Hot & Fresh Pizza",
      subtitle: "Handcrafted. Wood-fired. Delivered in 30 min.",
      buttonText: "Order Now",
      bg: "linear-gradient(135deg,#9b1a11 0%,#e8291c 60%,#f4a200 100%)",
      emoji: "🍕",
    },
    {
      title: "Cheese Burst Special",
      subtitle: "Extra cheese, extra love — every single time.",
      buttonText: "Explore Menu",
      bg: "linear-gradient(135deg,#7c2d12 0%,#c2410c 60%,#f59e0b 100%)",
      emoji: "🧀",
    },
    {
      title: "Family Feast Night",
      subtitle: "Feed the whole crew for less than you think.",
      buttonText: "See Combos",
      bg: "linear-gradient(135deg,#1c1917 0%,#44403c 60%,#d97706 100%)",
      emoji: "🍽️",
    },
  ],
  offers: [
    {
      code: "PIZZA50",
      discount: "₹50 OFF",
      condition: "on orders above ₹299",
      accent: "#e8291c",
      dark: "#9b1a11",
    },
    {
      code: "WELCOME20",
      discount: "20% OFF",
      condition: "on your first order",
      accent: "#f4a200",
      dark: "#92400e",
    },
    {
      code: "FREEDEL",
      discount: "Free Delivery",
      condition: "on orders above ₹399",
      accent: "#16a34a",
      dark: "#14532d",
    },
  ],
  combos: [
    {
      name: "Pizza Mania",
      items: "Large Pizza + Garlic Bread + 1L Coke",
      price: 499,
      originalPrice: 699,
      emoji: "🍕",
    },
    {
      name: "Family Feast",
      items: "2 Medium Pizzas + Garlic Bread + 2 Drinks",
      price: 899,
      originalPrice: 1299,
      emoji: "🍕",
    },
    {
      name: "Cheese Lover",
      items: "Cheese Burst Pizza + Cheese Garlic Bread",
      price: 599,
      originalPrice: 799,
      emoji: "🧀",
    },
  ],
  whyChooseUs: [
    {
      icon: "delivery",
      title: "30-Min Delivery",
      desc: "Guaranteed fast, every time",
      accent: "#e8291c",
    },
    {
      icon: "fresh",
      title: "Farm Fresh",
      desc: "100% organic ingredients",
      accent: "#16a34a",
    },
    {
      icon: "hygiene",
      title: "Hygienic Kitchen",
      desc: "FSSAI certified & spotless",
      accent: "#3b82f6",
    },
    {
      icon: "rating",
      title: "4.8★ Rated",
      desc: "5,000+ happy customers",
      accent: "#f4a200",
    },
  ],
  reviews: [
    {
      name: "Rahul Sharma",
      rating: 5,
      comment:
        "Best pizza in Dākor! Crispy crust, insane toppings. Delivered piping hot.",
      avatar: "R",
      verified: true,
    },
    {
      name: "Priya Patel",
      rating: 5,
      comment:
        "The cheese burst is absolutely addictive. I order it every weekend!",
      avatar: "P",
      verified: true,
    },
    {
      name: "Amit Kumar",
      rating: 5,
      comment: "Great quality, great price. The family combo is a total steal.",
      avatar: "A",
      verified: false,
    },
  ],
  instagramReels: [
    { id: 1, url: "", thumbnail: "🍕", title: "Margherita Magic" },
    { id: 2, url: "", thumbnail: "🧀", title: "Cheese Pull" },
    { id: 3, url: "", thumbnail: "🍅", title: "Sauce Secrets" },
    { id: 4, url: "", thumbnail: "🔥", title: "Wood-fire Action" },
  ],
  discountBanner: {
    enabled: true,
    title: "🎉 Weekend Special",
    description: "Get 20% off on all large pizzas",
    code: "WEEKEND20",
  },
  quickFilters: [
    { id: "veg", label: "🌿 Veg Pizzas" },
    { id: "nonveg", label: "🍗 Non-Veg" },
    { id: "cheese", label: "🧀 Cheese Burst" },
    { id: "spicy", label: "🌶️ Spicy" },
    { id: "vegan", label: "🌱 Vegan" },
    { id: "bbq", label: "🔥 BBQ Special" },
  ],
});

const ICON_MAP = {
  delivery: <DeliveryDining sx={{ fontSize: 36 }} />,
  fresh: <Agriculture sx={{ fontSize: 36 }} />,
  hygiene: <CleaningServices sx={{ fontSize: 36 }} />,
  rating: <Star sx={{ fontSize: 36 }} />,
};

const MARQUEE_ITEMS = [
  "🍕 Fresh Daily",
  "⚡ 30-Min Delivery",
  "🧀 Cheese Burst",
  "🌿 Organic Toppings",
  "🔥 Wood-fired",
  "⭐ 4.8 Rating",
  "🎉 Best Deals",
  "🚀 Order Now",
];

/* ════════════════════════════════════════════════
   COMPONENT
════════════════════════════════════════════════ */
const Home = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [homeData, setHomeData] = useState(null);
  const [products, setProducts] = useState([]);
  const [liveCount, setLiveCount] = useState(23);
  const [openReel, setOpenReel] = useState(false);
  const [currentReel, setCurrentReel] = useState(null);
  const [addedId, setAddedId] = useState(null);

  const API = API_URL || "http://localhost:5000/api";

  /* ── inject styles once ── */
  useEffect(() => {
    const el = document.createElement("style");
    el.textContent = GLOBAL_CSS;
    document.head.appendChild(el);
    return () => document.head.removeChild(el);
  }, []);

  /* ── scroll reveal ── */
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) =>
        entries.forEach(
          (e) => e.isIntersecting && e.target.classList.add("vis"),
        ),
      { threshold: 0.1 },
    );
    document.querySelectorAll(".sr").forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  });

  /* ── live order counter ── */
  useEffect(() => {
    const t = setInterval(() => {
      setLiveCount((prev) => {
        const n = prev + Math.floor(Math.random() * 5) - 2;
        return Math.min(50, Math.max(10, n));
      });
    }, 8000);
    return () => clearInterval(t);
  }, []);

  /* ── data fetch ── */
  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [homeRes, prodRes] = await Promise.all([
          fetch(`${API}/home/data`).catch(() => null),
          fetch(`${API}/products`).catch(() => null),
        ]);
        if (homeRes?.ok) {
          const d = await homeRes.json();
          setHomeData(d.success ? d.data : getDefaultHomeData());
        } else {
          setHomeData(getDefaultHomeData());
        }
        if (prodRes?.ok) {
          const d = await prodRes.json();
          setProducts((d.success ? d.data : d).slice(0, 4));
        }
      } catch {
        setHomeData(getDefaultHomeData());
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const handleAddToCart = async (product, e) => {
    e?.stopPropagation();
    if (!user) {
      navigate("/login");
      return;
    }
    setAddedId(product._id);
    await addToCart(product._id, 1, "medium", "thick");
    setTimeout(() => setAddedId(null), 1200);
  };

  const applyPromo = (code) =>
    navigate("/menu", { state: { promoCode: code } });

  /* ── loading ── */
  if (loading)
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Skeleton
          variant="rectangular"
          height={500}
          sx={{ borderRadius: 4, mb: 4 }}
        />
        <Grid container spacing={3}>
          {[1, 2, 3, 4].map((i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Skeleton
                variant="rectangular"
                height={320}
                sx={{ borderRadius: 3 }}
              />
            </Grid>
          ))}
        </Grid>
      </Container>
    );

  const data = homeData || getDefaultHomeData();

  /* ══════════════════════════════════════════════
     RENDER
  ══════════════════════════════════════════════ */
  return (
    <>
      {/* ── Cart FAB ── */}
      <Fab
        variant="extended"
        className="cart-fab"
        onClick={() => navigate("/cart")}
      >
        <ShoppingBag sx={{ fontSize: 20 }} />
        View Cart
      </Fab>

      {/* ── Discount banner ── */}
      {data.discountBanner?.enabled && (
        <div className="disc-banner">
          <Typography
            sx={{
              color: "rgba(255,255,255,0.6)",
              fontSize: 13,
              fontFamily: "var(--font-body)",
            }}
          >
            {data.discountBanner.title} — {data.discountBanner.description}
          </Typography>
          <Chip
            label={`CODE: ${data.discountBanner.code}`}
            size="small"
            onClick={() => applyPromo(data.discountBanner.code)}
            sx={{
              bgcolor: "var(--gold)",
              color: "#000",
              fontWeight: 800,
              fontSize: 11,
              cursor: "pointer",
              letterSpacing: 1,
              fontFamily: "var(--font-body)",
            }}
          />
        </div>
      )}

      {/* ══════════ HERO ══════════ */}
      <div className="hero-wrap">
        <div className="hero-grid-lines" />
        {/* background glow circles */}
        <div
          className="hero-bg-circle"
          style={{
            width: 500,
            height: 500,
            top: "-10%",
            right: "-10%",
            opacity: 0.25,
          }}
        />
        <div
          className="hero-bg-circle"
          style={{
            width: 300,
            height: 300,
            bottom: "10%",
            left: "-5%",
            opacity: 0.18,
            animationDelay: "3s",
          }}
        />

        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            alignItems: "center",
            justifyContent: "center",
            gap: { xs: 4, md: 8 },
            px: { xs: 3, md: 8 },
            py: { xs: 6, md: 0 },
            position: "relative",
            zIndex: 2,
          }}
        >
          {/* Text column */}
          <Box sx={{ flex: 1, maxWidth: 580 }}>
            <div className="live-badge" style={{ marginBottom: 24 }}>
              <div className="live-dot" />
              <Typography
                sx={{
                  color: "rgba(255,255,255,0.7)",
                  fontSize: 13,
                  fontFamily: "var(--font-body)",
                }}
              >
                🔥 {liveCount} orders in the last hour
              </Typography>
            </div>

            <h1
              className="hero-title"
              style={{ fontSize: "clamp(40px,7vw,80px)", marginBottom: 16 }}
            >
              Craving <em>Great</em>
              <br />
              Pizza Tonight?
            </h1>
            <p className="hero-sub" style={{ marginBottom: 36 }}>
              Handcrafted · Wood-fired · Fresh Daily
            </p>

            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
              <Button className="hero-cta" onClick={() => navigate("/menu")}>
                Order Now <ArrowForward sx={{ fontSize: 18 }} />
              </Button>
              <Button className="hero-ghost" onClick={() => navigate("/menu")}>
                <LocalPizza sx={{ fontSize: 18 }} /> View Menu
              </Button>
            </Box>

            {/* Stats row */}
            <Box sx={{ display: "flex", gap: 4, mt: 5, flexWrap: "wrap" }}>
              {[
                ["5K+", "Happy Customers"],
                ["30min", "Avg Delivery"],
                ["4.8★", "Rating"],
              ].map(([val, label]) => (
                <Box key={label}>
                  <Typography
                    sx={{
                      fontFamily: "var(--font-display)",
                      fontSize: 28,
                      fontWeight: 700,
                      color: "var(--white)",
                    }}
                  >
                    {val}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 12,
                      color: "rgba(255,255,255,0.4)",
                      fontFamily: "var(--font-body)",
                    }}
                  >
                    {label}
                  </Typography>
                </Box>
              ))}
            </Box>
          </Box>

          {/* Hero emoji column */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              flexShrink: 0,
            }}
          >
            <Box
              sx={{
                width: { xs: 220, md: 340 },
                height: { xs: 220, md: 340 },
                borderRadius: "50%",
                background:
                  "radial-gradient(circle, rgba(232,41,28,0.25) 0%, transparent 70%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              }}
            >
              <span className="hero-emoji">🍕</span>
              {/* Orbiting chip */}
              <Box
                sx={{
                  position: "absolute",
                  top: -10,
                  right: -10,
                  background: "var(--gold)",
                  color: "#000",
                  borderRadius: 20,
                  px: 1.5,
                  py: 0.5,
                  fontSize: 12,
                  fontWeight: 800,
                  fontFamily: "var(--font-body)",
                  animation: "floatChip 3s ease-in-out infinite",
                }}
              >
                Fresh!
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Swiper slides at bottom */}
        <Box sx={{ position: "relative", zIndex: 2, width: "100%", pb: 2 }}>
          <Swiper
            modules={[Autoplay, Pagination]}
            autoplay={{ delay: 5000, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            loop
          >
            {data.heroSlides.map((slide, i) => (
              <SwiperSlide key={i}>
                <Box
                  sx={{
                    mx: { xs: 2, md: 6 },
                    mb: 2,
                    borderRadius: 3,
                    overflow: "hidden",
                    background:
                      slide.bg || "linear-gradient(135deg,#9b1a11,#e8291c)",
                    p: { xs: "20px 24px", md: "24px 40px" },
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 2,
                  }}
                >
                  <Box>
                    <Typography
                      sx={{
                        fontFamily: "var(--font-display)",
                        fontSize: { xs: 18, md: 24 },
                        fontWeight: 700,
                        color: "#fff",
                        mb: 0.5,
                      }}
                    >
                      {slide.title}
                    </Typography>
                    <Typography
                      sx={{
                        color: "rgba(255,255,255,0.7)",
                        fontSize: 13,
                        fontFamily: "var(--font-body)",
                      }}
                    >
                      {slide.subtitle}
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 2,
                      flexShrink: 0,
                    }}
                  >
                    <span style={{ fontSize: 36 }}>{slide.emoji}</span>
                    <Button
                      onClick={() => navigate("/menu")}
                      sx={{
                        bgcolor: "rgba(255,255,255,0.2)",
                        color: "#fff",
                        borderRadius: 20,
                        fontFamily: "var(--font-body)",
                        fontWeight: 700,
                        fontSize: 13,
                        px: 3,
                        textTransform: "none",
                        whiteSpace: "nowrap",
                        "&:hover": { bgcolor: "rgba(255,255,255,0.3)" },
                      }}
                    >
                      {slide.buttonText} →
                    </Button>
                  </Box>
                </Box>
              </SwiperSlide>
            ))}
          </Swiper>
        </Box>
      </div>

      {/* ── Marquee strip ── */}
      <Box sx={{ bgcolor: "var(--charcoal)", py: 1.5, overflow: "hidden" }}>
        <div className="marquee-track">
          <div className="marquee-inner">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
              <Typography
                key={i}
                sx={{
                  color: "rgba(255,255,255,0.4)",
                  fontSize: 12,
                  fontWeight: 600,
                  fontFamily: "var(--font-body)",
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                }}
              >
                {item}
              </Typography>
            ))}
          </div>
        </div>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
        {/* ══════════ QUICK FILTERS ══════════ */}
        <Box className="sr" sx={{ mb: { xs: 6, md: 10 } }}>
          <p className="section-eyebrow">Browse by type</p>
          <h2 className="section-label" style={{ marginBottom: 28 }}>
            What are you <em>craving?</em>
          </h2>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1.5 }}>
            {(
              data.quickFilters || [
                { id: "veg", label: "🌿 Veg" },
                { id: "nonveg", label: "🍗 Non-Veg" },
                { id: "cheese", label: "🧀 Cheese" },
                { id: "spicy", label: "🌶️ Spicy" },
              ]
            ).map((f) => (
              <Button
                key={f.id}
                className="qf-btn"
                onClick={() => navigate(`/menu?category=${f.id}`)}
              >
                {f.label}
              </Button>
            ))}
          </Box>
        </Box>

        {/* ══════════ BEST SELLERS ══════════ */}
        <Box className="sr" sx={{ mb: { xs: 6, md: 10 } }}>
          <p className="section-eyebrow">Crowd favourites</p>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              mb: 4,
              flexWrap: "wrap",
              gap: 2,
            }}
          >
            <h2 className="section-label">
              🔥 Best <em>Sellers</em>
            </h2>
            <Button
              onClick={() => navigate("/menu")}
              endIcon={<ArrowForward />}
              sx={{
                fontFamily: "var(--font-body)",
                fontWeight: 700,
                color: "var(--red)",
                textTransform: "none",
                fontSize: 14,
                "&:hover": { bgcolor: "#fff5f5" },
                borderRadius: 20,
              }}
            >
              Full Menu
            </Button>
          </Box>

          {products.length === 0 ? (
            <Grid container spacing={3}>
              {[1, 2, 3, 4].map((i) => (
                <Grid item xs={12} sm={6} md={3} key={i}>
                  <Skeleton
                    variant="rectangular"
                    height={320}
                    sx={{ borderRadius: 3 }}
                  />
                </Grid>
              ))}
            </Grid>
          ) : (
            <Grid container spacing={3}>
              {products.map((p) => (
                <Grid item xs={12} sm={6} md={3} key={p._id}>
                  <Card
                    className="p-card"
                    onClick={() => navigate(`/product/${p._id}`)}
                  >
                    <div className="p-card-img">
                      {p.image ? (
                        <img src={p.image} alt={p.name} />
                      ) : (
                        <div className="p-card-img-emoji">🍕</div>
                      )}
                      {p.totalReviews > 50 && (
                        <Chip
                          label="🔥 Popular"
                          size="small"
                          sx={{
                            position: "absolute",
                            top: 10,
                            left: 10,
                            bgcolor: "var(--gold)",
                            color: "#000",
                            fontWeight: 800,
                            fontSize: 11,
                            fontFamily: "var(--font-body)",
                          }}
                        />
                      )}
                    </div>
                    <CardContent sx={{ p: 2.5 }}>
                      <Typography
                        sx={{
                          fontFamily: "var(--font-display)",
                          fontSize: 19,
                          fontWeight: 700,
                          color: "var(--charcoal)",
                          mb: 0.5,
                          lineHeight: 1.2,
                        }}
                      >
                        {p.name}
                      </Typography>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 0.75,
                          mb: 1,
                        }}
                      >
                        <Rating
                          value={p.averageRating || 4.5}
                          precision={0.5}
                          size="small"
                          readOnly
                          sx={{ color: "var(--gold)", fontSize: 15 }}
                        />
                        <Typography
                          variant="caption"
                          sx={{
                            color: "#9ca3af",
                            fontFamily: "var(--font-body)",
                          }}
                        >
                          ({p.totalReviews || 0})
                        </Typography>
                      </Box>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          mb: 2,
                          fontSize: 13,
                          lineHeight: 1.5,
                          fontFamily: "var(--font-body)",
                          display: "-webkit-box",
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: "vertical",
                          overflow: "hidden",
                        }}
                      >
                        {p.description ||
                          "Handcrafted fresh daily with premium ingredients."}
                      </Typography>
                      <Box
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Typography
                          sx={{
                            fontFamily: "var(--font-display)",
                            fontSize: 24,
                            fontWeight: 700,
                            color: "var(--red)",
                          }}
                        >
                          ₹{p.price}
                        </Typography>
                        <Button
                          className="add-btn"
                          size="small"
                          startIcon={
                            addedId === p._id ? (
                              <FlashOn />
                            ) : (
                              <ShoppingCart sx={{ fontSize: 15 }} />
                            )
                          }
                          onClick={(e) => handleAddToCart(p, e)}
                        >
                          {addedId === p._id ? "Added!" : "Add"}
                        </Button>
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>

        {/* ══════════ OFFERS ══════════ */}
        <Box className="sr" sx={{ mb: { xs: 6, md: 10 } }}>
          <p className="section-eyebrow">Limited time</p>
          <h2 className="section-label" style={{ marginBottom: 28 }}>
            🎉 Hot <em>Offers</em>
          </h2>
          <Grid container spacing={3}>
            {data.offers.map((offer, i) => (
              <Grid item xs={12} md={4} key={i}>
                <Paper
                  className="offer-card"
                  sx={{
                    p: 3.5,
                    background: `linear-gradient(135deg, ${offer.dark}, ${offer.accent})`,
                  }}
                  onClick={() => applyPromo(offer.code)}
                  elevation={0}
                >
                  <LocalOffer
                    sx={{
                      fontSize: 36,
                      color: "rgba(255,255,255,0.6)",
                      mb: 1.5,
                    }}
                  />
                  <Typography
                    sx={{
                      fontFamily: "var(--font-display)",
                      fontSize: 42,
                      fontWeight: 700,
                      color: "#fff",
                      lineHeight: 1,
                      mb: 0.5,
                    }}
                  >
                    {offer.discount}
                  </Typography>
                  <Typography
                    sx={{
                      color: "rgba(255,255,255,0.65)",
                      fontSize: 14,
                      fontFamily: "var(--font-body)",
                      mb: 2.5,
                    }}
                  >
                    {offer.condition}
                  </Typography>
                  <Chip
                    label={`CODE: ${offer.code}`}
                    size="small"
                    sx={{
                      bgcolor: "rgba(255,255,255,0.18)",
                      color: "#fff",
                      fontWeight: 800,
                      fontSize: 11,
                      letterSpacing: 1,
                      border: "1px solid rgba(255,255,255,0.3)",
                      fontFamily: "var(--font-body)",
                    }}
                  />
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* ══════════ COMBO DEALS ══════════ */}
        <Box className="sr" sx={{ mb: { xs: 6, md: 10 } }}>
          <p className="section-eyebrow">Save more</p>
          <h2 className="section-label" style={{ marginBottom: 28 }}>
            🍕 Combo <em>Deals</em>
          </h2>
          <Grid container spacing={3}>
            {data.combos.map((combo, i) => (
              <Grid item xs={12} md={4} key={i}>
                <Paper
                  className="combo-card"
                  elevation={0}
                  sx={{ p: 0, overflow: "hidden" }}
                >
                  {/* Save badge */}
                  <Box
                    sx={{
                      px: 3,
                      pt: 3,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                  >
                    <Chip
                      label={`SAVE ${Math.round(((combo.originalPrice - combo.price) / combo.originalPrice) * 100)}%`}
                      size="small"
                      sx={{
                        bgcolor: "var(--gold)",
                        color: "#000",
                        fontWeight: 800,
                        fontSize: 11,
                        fontFamily: "var(--font-body)",
                      }}
                    />
                    <span style={{ fontSize: 52 }}>{combo.emoji}</span>
                  </Box>
                  <Box sx={{ px: 3, pb: 3 }}>
                    <Typography
                      sx={{
                        fontFamily: "var(--font-display)",
                        fontSize: 22,
                        fontWeight: 700,
                        color: "#fff",
                        mb: 0.5,
                      }}
                    >
                      {combo.name}
                    </Typography>
                    <Typography
                      sx={{
                        color: "rgba(255,255,255,0.5)",
                        fontSize: 13,
                        fontFamily: "var(--font-body)",
                        mb: 2,
                      }}
                    >
                      {combo.items}
                    </Typography>
                    <Box
                      sx={{ display: "flex", alignItems: "baseline", gap: 1.5 }}
                    >
                      <Typography
                        sx={{
                          fontFamily: "var(--font-display)",
                          fontSize: 32,
                          fontWeight: 700,
                          color: "var(--gold)",
                        }}
                      >
                        ₹{combo.price}
                      </Typography>
                      <Typography
                        sx={{
                          color: "rgba(255,255,255,0.3)",
                          fontSize: 14,
                          textDecoration: "line-through",
                          fontFamily: "var(--font-body)",
                        }}
                      >
                        ₹{combo.originalPrice}
                      </Typography>
                    </Box>
                    <Button
                      fullWidth
                      onClick={() => navigate("/menu")}
                      sx={{
                        mt: 2,
                        bgcolor: "rgba(255,255,255,0.1)",
                        color: "#fff",
                        borderRadius: 12,
                        fontFamily: "var(--font-body)",
                        fontWeight: 600,
                        textTransform: "none",
                        fontSize: 14,
                        "&:hover": {
                          bgcolor: "var(--red)",
                          boxShadow: "0 4px 18px var(--red-glow)",
                        },
                        transition: "all 0.25s ease",
                      }}
                    >
                      Order This Combo →
                    </Button>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* ══════════ WHY CHOOSE US ══════════ */}
        <Box className="sr" sx={{ mb: { xs: 6, md: 10 } }}>
          <p className="section-eyebrow">Our promise</p>
          <h2
            className="section-label"
            style={{ textAlign: "center", marginBottom: 40 }}
          >
            Why <em>Choose Us?</em>
          </h2>
          <Grid container spacing={3}>
            {data.whyChooseUs.map((item, i) => (
              <Grid item xs={6} sm={3} key={i}>
                <Paper className="why-card" elevation={0}>
                  <Avatar
                    sx={{
                      bgcolor: `${item.accent}18`,
                      color: item.accent,
                      width: 68,
                      height: 68,
                      mx: "auto",
                      mb: 2,
                    }}
                  >
                    {ICON_MAP[item.icon]}
                  </Avatar>
                  <Typography
                    sx={{
                      fontFamily: "var(--font-display)",
                      fontSize: 18,
                      fontWeight: 700,
                      color: "var(--charcoal)",
                      mb: 0.5,
                    }}
                  >
                    {item.title}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: 13,
                      color: "#6b7280",
                      fontFamily: "var(--font-body)",
                    }}
                  >
                    {item.desc}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* ══════════ REVIEWS ══════════ */}
        <Box className="sr" sx={{ mb: { xs: 6, md: 10 } }}>
          <p className="section-eyebrow" style={{ textAlign: "center" }}>
            Testimonials
          </p>
          <h2
            className="section-label"
            style={{ textAlign: "center", marginBottom: 40 }}
          >
            ⭐ What Customers <em>Say</em>
          </h2>
          <Grid container spacing={3}>
            {data.reviews.map((rev, i) => (
              <Grid item xs={12} md={4} key={i}>
                <Paper className="review-card" elevation={0}>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1.5,
                      mb: 2,
                      position: "relative",
                      zIndex: 1,
                    }}
                  >
                    <Avatar
                      sx={{
                        bgcolor: "var(--red)",
                        width: 48,
                        height: 48,
                        fontFamily: "var(--font-display)",
                        fontSize: 20,
                        fontWeight: 700,
                      }}
                    >
                      {rev.avatar}
                    </Avatar>
                    <Box>
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                      >
                        <Typography
                          sx={{
                            fontFamily: "var(--font-body)",
                            fontWeight: 700,
                            color: "var(--charcoal)",
                            fontSize: 15,
                          }}
                        >
                          {rev.name}
                        </Typography>
                        {rev.verified && (
                          <Verified
                            sx={{ fontSize: 14, color: "var(--red)" }}
                          />
                        )}
                      </Box>
                      <Rating
                        value={rev.rating}
                        readOnly
                        size="small"
                        sx={{ color: "var(--gold)", fontSize: 14 }}
                      />
                    </Box>
                  </Box>
                  <Typography
                    sx={{
                      fontFamily: "var(--font-body)",
                      fontSize: 15,
                      color: "#374151",
                      lineHeight: 1.6,
                      fontStyle: "italic",
                      position: "relative",
                      zIndex: 1,
                    }}
                  >
                    {rev.comment}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* ══════════ INSTAGRAM REELS ══════════ */}
        {data.instagramReels?.length > 0 && (
          <Box className="sr" sx={{ mb: { xs: 6, md: 10 } }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                mb: 4,
                flexWrap: "wrap",
                justifyContent: "space-between",
              }}
            >
              <Box>
                <p className="section-eyebrow">Social media</p>
                <h2 className="section-label">
                  <Instagram
                    sx={{
                      verticalAlign: "middle",
                      color: "#e4405f",
                      fontSize: 36,
                      mr: 1,
                    }}
                  />
                  Watch Our <em>Reels</em>
                </h2>
              </Box>
            </Box>
            <Grid container spacing={2}>
              {data.instagramReels.map((reel, i) => (
                <Grid item xs={6} sm={3} key={reel.id || i}>
                  <Paper
                    className="reel-card"
                    elevation={0}
                    onClick={() => {
                      setCurrentReel(reel);
                      setOpenReel(true);
                    }}
                  >
                    <Box
                      sx={{
                        height: 220,
                        bgcolor: "linear-gradient(135deg,#fde8d0,#fff5ee)",
                        background: "linear-gradient(135deg,#fde8d0,#fff5ee)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 72,
                        position: "relative",
                      }}
                    >
                      {reel.thumbnail}
                      <Box
                        sx={{
                          position: "absolute",
                          inset: 0,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          bgcolor: "rgba(0,0,0,0.15)",
                          opacity: 0,
                          transition: "opacity 0.2s",
                          "&:hover": { opacity: 1 },
                        }}
                      >
                        <PlayCircle
                          sx={{
                            fontSize: 56,
                            color: "#fff",
                            filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.4))",
                          }}
                        />
                      </Box>
                    </Box>
                    <Box sx={{ p: 2 }}>
                      <Typography
                        sx={{
                          fontFamily: "var(--font-body)",
                          fontWeight: 600,
                          fontSize: 14,
                          color: "var(--charcoal)",
                        }}
                      >
                        {reel.title}
                      </Typography>
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* ══════════ DELIVERY CTA ══════════ */}
        <Box className="sr">
          <div className="delivery-section">
            <LocationOn
              sx={{
                fontSize: 52,
                color: "var(--gold)",
                mb: 1,
                position: "relative",
                zIndex: 1,
              }}
            />
            <Typography
              sx={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(28px,5vw,48px)",
                fontWeight: 700,
                color: "#fff",
                mb: 1,
                position: "relative",
                zIndex: 1,
              }}
            >
              We Deliver to <em style={{ color: "var(--gold)" }}>Your Door</em>
            </Typography>
            <Typography
              sx={{
                color: "rgba(255,255,255,0.5)",
                fontSize: 16,
                mb: 4,
                fontFamily: "var(--font-body)",
                position: "relative",
                zIndex: 1,
              }}
            >
              Check if we deliver to your area in seconds
            </Typography>
            <Box
              sx={{
                display: "flex",
                gap: 2,
                justifyContent: "center",
                flexWrap: "wrap",
                position: "relative",
                zIndex: 1,
              }}
            >
              <Button
                className="hero-cta"
                onClick={() => navigate("/checkout")}
                startIcon={<LocationOn />}
              >
                Check Delivery
              </Button>
              <Button className="hero-ghost" onClick={() => navigate("/menu")}>
                Browse Menu →
              </Button>
            </Box>
          </div>
        </Box>
      </Container>

      {/* ── Reel Dialog ── */}
      <Dialog
        open={openReel}
        onClose={() => setOpenReel(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 4, overflow: "hidden" } }}
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            bgcolor: "var(--charcoal)",
            color: "#fff",
            fontFamily: "var(--font-display)",
            fontSize: 22,
          }}
        >
          {currentReel?.title}
          <IconButton
            onClick={() => setOpenReel(false)}
            sx={{ color: "rgba(255,255,255,0.6)" }}
          >
            <Close />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 0, bgcolor: "#000" }}>
          {currentReel?.url ? (
            <Box
              sx={{ position: "relative", paddingBottom: "177.77%", height: 0 }}
            >
              <iframe
                src={currentReel.url}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  border: "none",
                }}
                allowFullScreen
                title="Reel"
              />
            </Box>
          ) : (
            <Box
              sx={{
                height: 300,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 80,
                flexDirection: "column",
                gap: 2,
              }}
            >
              {currentReel?.thumbnail}
              <Typography
                sx={{
                  color: "rgba(255,255,255,0.4)",
                  fontSize: 14,
                  fontFamily: "var(--font-body)",
                }}
              >
                Reel coming soon!
              </Typography>
            </Box>
          )}
        </DialogContent>
      </Dialog>

      <style>{`
        @keyframes floatChip {
          0%,100% { transform: translateY(0) rotate(-3deg); }
          50%      { transform: translateY(-10px) rotate(3deg); }
        }
      `}</style>
    </>
  );
};

export default Home;
