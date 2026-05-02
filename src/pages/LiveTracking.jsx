// pizza-frontend/src/pages/LiveTracking.jsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Box,
  Paper,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  Collapse,
  LinearProgress,
  Avatar,
  Rating,
  Snackbar,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  LocationOn,
  TwoWheeler,
  CheckCircle,
  Schedule,
  Phone,
  Share,
  ExpandMore,
  ExpandLess,
  Navigation,
  Home,
  Refresh,
  Error as ErrorIcon,
  Speed,
  MyLocation,
  GpsFixed,
  Cancel as CancelIcon,
  CheckCircle as DeliveredIcon,
} from "@mui/icons-material";
import { useSocket } from "../context/SocketContext";
import API_URL from "../config/api";
import "./css/LiveTracking.css";

let L = null;

const LiveTracking = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const { socket, isConnected } = useSocket();

  const [order, setOrder] = useState(null);
  const [deliveryBoy, setDeliveryBoy] = useState(null);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [gettingUserLocation, setGettingUserLocation] = useState(false);
  const [showUserMarker, setShowUserMarker] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [estimatedArrival, setEstimatedArrival] = useState(null);
  const [distance, setDistance] = useState(null);
  const [userToDeliveryDistance, setUserToDeliveryDistance] = useState(null);
  const [userToDeliveryTime, setUserToDeliveryTime] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [orderStatus, setOrderStatus] = useState("");
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [mapLoaded, setMapLoaded] = useState(false);

  // New states for order status handling
  const [isDelivered, setIsDelivered] = useState(false);
  const [isExpired, setIsExpired] = useState(false);
  const [isCancelled, setIsCancelled] = useState(false);
  const [deliveredAt, setDeliveredAt] = useState(null);
  const [trackingActive, setTrackingActive] = useState(true);

  const mapRef = useRef(null);
  const deliveryMarkerRef = useRef(null);
  const userMarkerRef = useRef(null);
  const routeRef = useRef(null);
  const mapInitialized = useRef(false);

  // Calculate distance between two coordinates (Haversine formula)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Get user's current location
  const getUserCurrentLocation = () => {
    if (!trackingActive) {
      setSnackbarMessage("Tracking is no longer available for this order");
      setSnackbarOpen(true);
      return;
    }

    setGettingUserLocation(true);
    setSnackbarMessage("Fetching your location...");
    setSnackbarOpen(true);

    if (!navigator.geolocation) {
      setSnackbarMessage("Geolocation is not supported by your browser");
      setSnackbarOpen(true);
      setGettingUserLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy } = position.coords;

        setUserLocation({
          lat: latitude,
          lng: longitude,
          accuracy: accuracy,
          timestamp: Date.now(),
        });
        setShowUserMarker(true);
        setGettingUserLocation(false);

        const accuracyMeters = Math.round(accuracy);
        setSnackbarMessage(
          `Your location found! Accuracy: +-${accuracyMeters}m`,
        );
        setSnackbarOpen(true);

        if (mapRef.current) {
          mapRef.current.setView([latitude, longitude], 15);
        }

        if (currentLocation) {
          const distanceToDelivery = calculateDistance(
            latitude,
            longitude,
            currentLocation.lat,
            currentLocation.lng,
          );
          setUserToDeliveryDistance(distanceToDelivery.toFixed(1));
          setUserToDeliveryTime(Math.round(distanceToDelivery * 2));
          setSnackbarMessage(
            `You are ${distanceToDelivery.toFixed(1)} km from your delivery`,
          );
          setSnackbarOpen(true);
        }
      },
      (error) => {
        let errorMessage = "Unable to get your location. ";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage +=
              "Please allow location access in your browser settings.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage += "Location information is unavailable.";
            break;
          case error.TIMEOUT:
            errorMessage += "Location request timed out. Please try again.";
            break;
          default:
            errorMessage += "Please check your location settings.";
        }
        setSnackbarMessage(errorMessage);
        setSnackbarOpen(true);
        setGettingUserLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  };

  // Draw route between two points
  const drawRouteBetweenPoints = useCallback(
    async (map, start, end, color = "#e63946") => {
      if (!map) return;
      try {
        const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?overview=full&geometries=geojson`;

        const response = await fetch(osrmUrl);
        const routeData = await response.json();

        if (routeData.routes && routeData.routes.length > 0) {
          const route = routeData.routes[0];

          if (routeRef.current) {
            map.removeLayer(routeRef.current);
          }

          routeRef.current = L.geoJSON(route.geometry, {
            style: {
              color: color,
              weight: 4,
              opacity: 0.8,
              dashArray: "8, 8",
            },
          }).addTo(map);

          const distanceKm = (route.distance / 1000).toFixed(1);
          const durationMinutes = Math.round(route.duration / 60);

          setDistance(distanceKm);
          setEstimatedArrival(durationMinutes);

          const bounds = L.latLngBounds(start, end);
          map.fitBounds(bounds, { padding: [50, 50] });

          return { distance: distanceKm, duration: durationMinutes };
        }
        return null;
      } catch (err) {
        console.error("Route drawing error:", err);
        return null;
      }
    },
    [],
  );

  // Fetch order and delivery details
  const fetchOrderDetails = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};

      const response = await fetch(`${API_URL}/orders/track/${orderId}`, {
        headers,
      });

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Order not found");
        }
        throw new Error("Failed to fetch order details");
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || "Failed to load tracking");
      }

      // Handle different order states
      if (data.isCancelled) {
        setIsCancelled(true);
        setIsDelivered(false);
        setIsExpired(false);
        setTrackingActive(false);
        setStatusMessage(data.message);
        setLoading(false);
        return;
      }

      if (data.isExpired) {
        setIsExpired(true);
        setIsDelivered(true);
        setIsCancelled(false);
        setTrackingActive(false);
        setDeliveredAt(data.deliveredAt);
        setStatusMessage(data.message);
        setLoading(false);
        return;
      }

      if (data.isDelivered && !data.isExpired) {
        setIsDelivered(true);
        setIsExpired(false);
        setIsCancelled(false);
        setTrackingActive(false);
        setDeliveredAt(data.deliveredAt);
        setStatusMessage(data.message);
        setOrder(data.order);
        if (data.deliveryBoy) {
          setDeliveryBoy(data.deliveryBoy);
        }
        setLoading(false);
        return;
      }

      // Active tracking
      setIsDelivered(false);
      setIsExpired(false);
      setIsCancelled(false);
      setTrackingActive(true);

      setOrder(data.order);
      setOrderStatus(
        data.order?.orderStatus || data.order?.status || "pending",
      );

      if (data.deliveryBoy) {
        setDeliveryBoy(data.deliveryBoy);
        if (data.lastLocation?.lat || data.deliveryBoy.currentLocation?.lat) {
          const location =
            data.lastLocation || data.deliveryBoy.currentLocation;
          setCurrentLocation({
            lat: location.lat,
            lng: location.lng,
            timestamp: location.lastUpdated || Date.now(),
          });
        }
      }

      setStatusMessage(
        getStatusMessage(data.order?.orderStatus || data.order?.status),
      );
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [orderId]);

  useEffect(() => {
    fetchOrderDetails();
  }, [fetchOrderDetails]);

  const getStatusMessage = (status) => {
    const messages = {
      pending: "Order confirmed! Waiting for delivery partner",
      confirmed: "Order confirmed! Being prepared",
      preparing: "Your pizza is being made!",
      ready_for_delivery: "Order ready! Finding a delivery partner",
      assigned: "Delivery partner assigned! Tracking started",
      picked_up: "Delivery partner has picked up your order!",
      out_for_delivery: "Your order is out for delivery!",
      delivered: "Order delivered! Enjoy your pizza!",
      cancelled: "Order cancelled",
    };
    return messages[status] || "Preparing your order";
  };

  // Initialize map (only for active tracking)
  useEffect(() => {
    if (!trackingActive) return;
    if (!currentLocation || mapInitialized.current || !order) return;

    mapInitialized.current = true;

    const initMap = async () => {
      try {
        const leaflet = await import("leaflet");
        L = leaflet.default;
        await import("leaflet/dist/leaflet.css");

        delete L.Icon.Default.prototype._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
          iconUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
          shadowUrl:
            "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
        });

        const map = L.map("tracking-map").setView(
          [currentLocation.lat, currentLocation.lng],
          isMobile ? 12 : 13,
        );

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap contributors",
          maxZoom: 19,
        }).addTo(map);

        // Delivery boy marker
        const deliveryIcon = L.divIcon({
          className: "delivery-marker",
          html: `
            <div class="custom-marker delivery-marker-pulse">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
                <path d="M12 2a8 8 0 0 0-8 8c0 5 8 13 8 13s8-8 8-13a8 8 0 0 0-8-8zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6z"/>
              </svg>
            </div>
          `,
          iconSize: [44, 44],
          popupAnchor: [0, -22],
        });

        deliveryMarkerRef.current = L.marker(
          [currentLocation.lat, currentLocation.lng],
          { icon: deliveryIcon },
        ).addTo(map);

        deliveryMarkerRef.current
          .bindPopup(
            `
            <div class="map-popup">
              <strong>${deliveryBoy?.name || "Delivery Partner"}</strong><br/>
              Star ${deliveryBoy?.rating || 5}/5<br/>
              ${deliveryBoy?.vehicleType || "Bike"}
            </div>
          `,
          )
          .openPopup();

        mapRef.current = map;
        setMapLoaded(true);
        L.control.scale().addTo(map);
      } catch (err) {
        console.error("Map initialization error:", err);
      }
    };

    initMap();
  }, [currentLocation, order, deliveryBoy, isMobile, trackingActive]);

  // Add user marker when location is available
  useEffect(() => {
    if (!trackingActive) return;
    if (!showUserMarker || !userLocation || !mapRef.current) return;

    const addUserMarker = async () => {
      const leaflet = await import("leaflet");

      if (userMarkerRef.current) {
        mapRef.current.removeLayer(userMarkerRef.current);
      }

      const userIcon = leaflet.default.divIcon({
        className: "user-marker",
        html: `
          <div class="custom-marker user-marker-pulse" style="background-color: #2196f3; width: 36px; height: 36px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 2px 10px rgba(0,0,0,0.3);">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
          </div>
        `,
        iconSize: [36, 36],
        popupAnchor: [0, -18],
      });

      userMarkerRef.current = leaflet.default
        .marker([userLocation.lat, userLocation.lng], { icon: userIcon })
        .addTo(mapRef.current);

      userMarkerRef.current.bindPopup(`
        <div class="map-popup">
          <strong>Your Current Location</strong><br/>
          Accuracy: +-${Math.round(userLocation.accuracy || 50)}m
        </div>
      `);

      if (currentLocation) {
        await drawRouteBetweenPoints(
          mapRef.current,
          [currentLocation.lat, currentLocation.lng],
          [userLocation.lat, userLocation.lng],
          "#2196f3",
        );
      }
    };

    addUserMarker();
  }, [
    showUserMarker,
    userLocation,
    currentLocation,
    drawRouteBetweenPoints,
    trackingActive,
  ]);

  // Update route when delivery boy moves
  useEffect(() => {
    if (!trackingActive) return;
    if (mapRef.current && currentLocation && userLocation && showUserMarker) {
      drawRouteBetweenPoints(
        mapRef.current,
        [currentLocation.lat, currentLocation.lng],
        [userLocation.lat, userLocation.lng],
        "#2196f3",
      );

      const dist = calculateDistance(
        userLocation.lat,
        userLocation.lng,
        currentLocation.lat,
        currentLocation.lng,
      );
      setUserToDeliveryDistance(dist.toFixed(1));
      setUserToDeliveryTime(Math.round(dist * 2));
    }
  }, [
    currentLocation,
    userLocation,
    showUserMarker,
    drawRouteBetweenPoints,
    trackingActive,
  ]);

  // Socket.IO location updates (only for active tracking)
  useEffect(() => {
    if (!trackingActive) return;
    if (!socket || !orderId || !isConnected) return;

    socket.emit("track-order", {
      orderId,
      deliveryBoyId: deliveryBoy?.id,
      customerId: localStorage.getItem("userId") || "guest",
    });

    const handleLocationUpdate = (data) => {
      if (data.orderId === orderId) {
        setCurrentLocation({
          lat: data.lat,
          lng: data.lng,
          timestamp: data.timestamp,
        });

        if (data.status === "nearby") {
          setSnackbarMessage("Your delivery partner is nearby!");
          setSnackbarOpen(true);
        }
      }
    };

    const handleOrderStatusUpdate = (data) => {
      if (data.orderId === orderId) {
        setOrderStatus(data.status);
        setStatusMessage(data.message);
        setSnackbarMessage(data.message);
        setSnackbarOpen(true);

        if ("Notification" in window && Notification.permission === "granted") {
          new Notification("Order Update", {
            body: data.message,
            icon: "/pizza-icon.png",
          });
        }
      }
    };

    socket.on("location-update", handleLocationUpdate);
    socket.on("order-status-update", handleOrderStatusUpdate);

    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    return () => {
      socket.off("location-update", handleLocationUpdate);
      socket.off("order-status-update", handleOrderStatusUpdate);
      socket.emit("stop-tracking", orderId);
    };
  }, [socket, orderId, deliveryBoy, isConnected, trackingActive]);

  const shareTrackingLink = () => {
    const trackingUrl = `${window.location.origin}/track/${orderId}`;
    if (navigator.share) {
      navigator.share({
        title: "Track Your Pizza Delivery",
        text: `Track your order #${orderId}`,
        url: trackingUrl,
      });
    } else {
      navigator.clipboard.writeText(trackingUrl);
      setSnackbarMessage("Tracking link copied to clipboard!");
      setSnackbarOpen(true);
    }
  };

  const getProgressPercentage = () => {
    if (isDelivered || isExpired || isCancelled) return 100;
    const stages = [
      "pending",
      "confirmed",
      "preparing",
      "ready_for_delivery",
      "assigned",
      "picked_up",
      "out_for_delivery",
      "delivered",
    ];
    const currentIndex = stages.indexOf(orderStatus);
    if (currentIndex === -1) return 0;
    if (orderStatus === "delivered") return 100;
    return (currentIndex / (stages.length - 1)) * 100;
  };

  // ========== CANCELLED ORDER VIEW ==========
  if (isCancelled) {
    return (
      <div className="lt-container">
        <div className="lt-header">
          <div className="lt-header-content">
            <div className="lt-logo">
              <CancelIcon />
              <div>
                <h1>Order Cancelled</h1>
                <p>Order #{orderId}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="lt-status-page">
          <div className="lt-status-card cancelled">
            <div className="lt-status-icon-large">
              <CancelIcon sx={{ fontSize: 80, color: "#dc2626" }} />
            </div>
            <h2>Order Cancelled</h2>
            <p>{statusMessage || "This order has been cancelled."}</p>
            <div className="lt-status-buttons">
              <button className="lt-home-btn" onClick={() => navigate("/")}>
                Back to Home
              </button>
              <button
                className="lt-order-btn"
                onClick={() => navigate("/orders")}
              >
                View My Orders
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ========== EXPIRED TRACKING VIEW (After 1 hour of delivery) ==========
  if (isExpired) {
    return (
      <div className="lt-container">
        <div className="lt-header">
          <div className="lt-header-content">
            <div className="lt-logo">
              <DeliveredIcon />
              <div>
                <h1>Delivery Complete</h1>
                <p>Order #{orderId}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="lt-status-page">
          <div className="lt-status-card expired">
            <div className="lt-status-icon-large">
              <DeliveredIcon sx={{ fontSize: 80, color: "#22c55e" }} />
            </div>
            <h2>Order Delivered!</h2>
            <p>Your order has been successfully delivered.</p>
            {deliveredAt && (
              <p className="lt-delivered-time">
                Delivered on: {new Date(deliveredAt).toLocaleString()}
              </p>
            )}
            <p className="lt-expired-message">
              This tracking link is no longer active.
            </p>
            <div className="lt-status-buttons">
              <button className="lt-home-btn" onClick={() => navigate("/")}>
                Back to Home
              </button>
              <button
                className="lt-order-btn"
                onClick={() => navigate("/orders")}
              >
                View My Orders
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ========== JUST DELIVERED VIEW (Within 1 hour) ==========
  if (isDelivered && !isExpired) {
    return (
      <div className="lt-container">
        <div className="lt-header">
          <div className="lt-header-content">
            <div className="lt-logo">
              <DeliveredIcon />
              <div>
                <h1>Order Delivered!</h1>
                <p>Order #{orderId}</p>
              </div>
            </div>
          </div>
        </div>
        <div className="lt-status-page">
          <div className="lt-status-card delivered">
            <div className="lt-status-icon-large">
              <DeliveredIcon sx={{ fontSize: 80, color: "#22c55e" }} />
            </div>
            <h2>Order Delivered Successfully!</h2>
            <p>{statusMessage}</p>
            {deliveryBoy && (
              <div className="lt-delivery-summary">
                <h4>Delivered by: {deliveryBoy.name}</h4>
                <Rating value={deliveryBoy.rating || 5} size="small" readOnly />
              </div>
            )}
            <div className="lt-status-buttons">
              <button
                className="lt-rate-btn"
                onClick={() => navigate(`/orders`)}
              >
                Rate Your Delivery
              </button>
              <button className="lt-home-btn" onClick={() => navigate("/")}>
                Order Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ========== LOADING STATE ==========
  if (loading) {
    return (
      <div className="lt-loading-screen">
        <div className="lt-loading-spinner"></div>
        <p>Loading tracking information...</p>
      </div>
    );
  }

  // ========== ERROR STATE ==========
  if (error) {
    return (
      <div className="lt-error-screen">
        <div className="lt-error-icon">⚠️</div>
        <h2>Something went wrong</h2>
        <p>{error}</p>
        <button
          className="lt-retry-btn"
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
        <button className="lt-home-btn" onClick={() => navigate("/")}>
          Back to Home
        </button>
      </div>
    );
  }

  // ========== ACTIVE TRACKING VIEW ==========
  return (
    <div className="lt-container">
      {/* Header */}
      <div className="lt-header">
        <div className="lt-header-content">
          <div className="lt-logo">
            <TwoWheeler />
            <div>
              <h1>Live Delivery Tracking</h1>
              <p>Order #{orderId}</p>
            </div>
          </div>
          <div className="lt-header-actions">
            <button
              className={`lt-icon-btn lt-location-btn ${gettingUserLocation ? "loading" : ""}`}
              onClick={getUserCurrentLocation}
              disabled={gettingUserLocation}
              title="Get my current location"
            >
              {gettingUserLocation ? (
                <div className="lt-small-spinner"></div>
              ) : (
                <MyLocation />
              )}
            </button>
            <button className="lt-icon-btn" onClick={shareTrackingLink}>
              <Share />
            </button>
            <button className="lt-icon-btn" onClick={fetchOrderDetails}>
              <Refresh />
            </button>
            <span className={`lt-status-chip ${orderStatus}`}>
              {orderStatus?.replace(/_/g, " ").toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* Connection Status */}
      {!isConnected && (
        <div className="lt-warning-banner">
          <span>Connecting to live updates...</span>
        </div>
      )}

      {/* Map Container */}
      <div className="lt-map-wrapper">
        <div id="tracking-map" className="lt-map"></div>
        {!mapLoaded && (
          <div className="lt-map-loading">
            <div className="lt-loading-spinner-small"></div>
            <span>Loading map...</span>
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="lt-progress-wrapper">
        <div className="lt-progress-bar">
          <div
            className="lt-progress-fill"
            style={{ width: `${getProgressPercentage()}%` }}
          ></div>
        </div>
      </div>

      {/* Info Panel */}
      <div className="lt-info-panel">
        {/* Status Message */}
        <div className="lt-status-message">
          <Speed className="lt-status-icon" />
          <span>{statusMessage}</span>
        </div>

        {/* Location Comparison */}
        {showUserMarker && userLocation && userToDeliveryDistance && (
          <div className="lt-location-compare">
            <div className="lt-compare-header">
              <GpsFixed />
              <span>Distance to Your Location</span>
            </div>
            <div className="lt-compare-stats">
              <div className="lt-compare-item">
                <span className="lt-compare-label">Distance:</span>
                <span className="lt-compare-value">
                  {userToDeliveryDistance} km
                </span>
              </div>
              <div className="lt-compare-item">
                <span className="lt-compare-label">Est. Time:</span>
                <span className="lt-compare-value">
                  {userToDeliveryTime} minutes
                </span>
              </div>
              <div className="lt-compare-item">
                <span className="lt-compare-label">Accuracy:</span>
                <span className="lt-compare-value">
                  + -{Math.round(userLocation.accuracy || 50)}m
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Delivery Boy Info */}
        {deliveryBoy && (
          <div className="lt-delivery-info">
            <div className="lt-delivery-avatar">
              {deliveryBoy.profileImage ? (
                <img src={deliveryBoy.profileImage} alt={deliveryBoy.name} />
              ) : (
                <span>{deliveryBoy.name?.charAt(0)}</span>
              )}
            </div>
            <div className="lt-delivery-details">
              <h3>{deliveryBoy.name}</h3>
              <div className="lt-rating">
                <Rating value={deliveryBoy.rating || 5} size="small" readOnly />
                <span>{deliveryBoy.totalDeliveries}+ deliveries</span>
              </div>
              <div className="lt-meta">
                <span>{deliveryBoy.vehicleType || "Bike"}</span>
              </div>
            </div>
            <button
              className="lt-toggle-btn"
              onClick={() => setShowDetails(!showDetails)}
            >
              {showDetails ? <ExpandLess /> : <ExpandMore />}
            </button>
          </div>
        )}

        {/* Order Details Collapse */}
        {showDetails && order && (
          <div className="lt-order-details">
            <h4>Order Details</h4>
            <div className="lt-items-list">
              {order.items?.map((item, idx) => (
                <div key={idx} className="lt-item">
                  <span>
                    {item.quantity}x {item.name}
                  </span>
                  <span>Rs.{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <Divider />
            <div className="lt-total">
              <strong>Total</strong>
              <strong className="lt-price">Rs.{order.totalAmount}</strong>
            </div>
            <div className="lt-payment">
              Payment: {order.paymentMethod?.toUpperCase()}
            </div>
          </div>
        )}

        {/* Delivery Address */}
        {order?.deliveryDetails && (
          <div className="lt-address">
            <Home />
            <div>
              <small>Delivery Address</small>
              <p>
                {order.deliveryDetails.fullName}
                <br />
                {order.deliveryDetails.address}
                <br />
                {order.deliveryDetails.city} - {order.deliveryDetails.pincode}
              </p>
            </div>
          </div>
        )}

        {/* Last Updated */}
        <div className="lt-timestamp">
          {currentLocation?.timestamp
            ? `Last updated: ${new Date(currentLocation.timestamp).toLocaleTimeString()}`
            : "Waiting for location updates..."}
        </div>
      </div>

      {/* Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        message={snackbarMessage}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />
    </div>
  );
};

export default LiveTracking;
