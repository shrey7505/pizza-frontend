import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Container,
  Paper,
  Typography,
  Button,
  Box,
  Grid,
  Card,
  CardContent,
  Divider,
  Rating,
  Chip,
  Fade,
  Grow,
  Zoom,
  Alert,
  IconButton,
  Avatar,
  CircularProgress,
} from "@mui/material";
import {
  CheckCircle,
  Home,
  ShoppingBag,
  Star,
  RateReview,
  LocalOffer,
  AccessTime,
  Restaurant,
  EmojiEmotions,
  Celebration,
  ThumbUp,
  Favorite,
} from "@mui/icons-material";
import Confetti from "react-confetti";
import { useWindowSize } from "react-use";

const OrderDelivered = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { width, height } = useWindowSize();
  const [showConfetti, setShowConfetti] = useState(true);
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Get order data from location state or localStorage
  useEffect(() => {
    const getOrderData = async () => {
      try {
        // Check if data passed via navigation state
        if (location.state?.orderData) {
          setOrderData(location.state.orderData);
        } else {
          // Try to get from localStorage
          const savedOrder = localStorage.getItem("lastDeliveredOrder");
          if (savedOrder) {
            setOrderData(JSON.parse(savedOrder));
          } else {
            // Create mock data if none exists
            setOrderData({
              orderId: "ORD" + Date.now(),
              deliveredAt: new Date().toISOString(),
              totalAmount: 0,
              items: [],
            });
          }
        }
      } catch (error) {
        console.error("Error loading order data:", error);
      } finally {
        setLoading(false);
      }
    };

    getOrderData();

    // Stop confetti after 5 seconds
    const timer = setTimeout(() => {
      setShowConfetti(false);
    }, 5000);

    // Clear localStorage after reading
    setTimeout(() => {
      localStorage.removeItem("lastDeliveredOrder");
    }, 10000);

    return () => clearTimeout(timer);
  }, [location]);

  const handleContinueShopping = () => {
    navigate("/menu");
  };

  const handleViewOrders = () => {
    navigate("/orders");
  };

  const handleReviewItems = () => {
    if (orderData?.orderId) {
      navigate(`/track-order?orderId=${orderData.orderId}`);
    } else {
      navigate("/orders");
    }
  };

  const handleHome = () => {
    navigate("/");
  };

  if (loading) {
    return (
      <Container sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <>
      {/* Confetti Animation */}
      {showConfetti && (
        <Confetti
          width={width}
          height={height}
          numberOfPieces={200}
          recycle={false}
          colors={["#ef4444", "#22c55e", "#fbbf24", "#3b82f6", "#ec489a"]}
        />
      )}

      <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        {/* Hero Section with Celebration */}
        <Zoom in timeout={500}>
          <Paper
            sx={{
              p: 4,
              background: "linear-gradient(135deg, #22c55e 0%, #16a34a 100%)",
              color: "white",
              textAlign: "center",
              borderRadius: 4,
              mb: 4,
              position: "relative",
              overflow: "hidden",
            }}
          >
            <Box sx={{ position: "relative", zIndex: 1 }}>
              <Grow in timeout={800}>
                <Box sx={{ mb: 2 }}>
                  <CheckCircle
                    sx={{ fontSize: 80, filter: "drop-shadow(0 4px 8px rgba(0,0,0,0.2))" }}
                  />
                </Box>
              </Grow>

              <Fade in timeout={1000}>
                <Typography variant="h3" gutterBottom sx={{ fontWeight: "bold" }}>
                  Order Delivered! 🎉
                </Typography>
              </Fade>

              <Fade in timeout={1200}>
                <Typography variant="h6" sx={{ mb: 2, opacity: 0.95 }}>
                  Thank you for choosing Pizza Shop!
                </Typography>
              </Fade>

              <Fade in timeout={1400}>
                <Typography variant="body1" sx={{ opacity: 0.9 }}>
                  We hope you enjoyed your delicious meal
                </Typography>
              </Fade>
            </Box>

            {/* Decorative elements */}
            <Box
              sx={{
                position: "absolute",
                top: -50,
                right: -50,
                width: 200,
                height: 200,
                borderRadius: "50%",
                bgcolor: "rgba(255,255,255,0.1)",
                zIndex: 0,
              }}
            />
            <Box
              sx={{
                position: "absolute",
                bottom: -50,
                left: -50,
                width: 150,
                height: 150,
                borderRadius: "50%",
                bgcolor: "rgba(255,255,255,0.1)",
                zIndex: 0,
              }}
            />
          </Paper>
        </Zoom>

        {/* Thank You Message Card */}
        <Grow in timeout={600}>
          <Card sx={{ mb: 3, borderRadius: 3, overflow: "hidden" }}>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ textAlign: "center", mb: 3 }}>
                <EmojiEmotions sx={{ fontSize: 50, color: "#fbbf24", mb: 1 }} />
                <Typography variant="h5" gutterBottom sx={{ fontWeight: "bold" }}>
                  Thank You for Your Order!
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Your delicious pizza has been successfully delivered
                </Typography>
              </Box>

              <Divider sx={{ my: 2 }} />

              {/* Order Details */}
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Order Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Order ID
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                      {orderData?.orderId || "N/A"}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">
                      Delivered At
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                      {orderData?.deliveredAt
                        ? new Date(orderData.deliveredAt).toLocaleString()
                        : new Date().toLocaleString()}
                    </Typography>
                  </Grid>
                </Grid>
              </Box>

              {orderData?.items && orderData.items.length > 0 && (
                <>
                  <Divider sx={{ my: 2 }} />
                  <Box>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Order Summary
                    </Typography>
                    {orderData.items.slice(0, 3).map((item, index) => (
                      <Box
                        key={index}
                        sx={{
                          display: "flex",
                          justifyContent: "space-between",
                          mb: 1,
                          py: 1,
                        }}
                      >
                        <Typography variant="body2">
                          {item.quantity}x {item.name}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: "bold" }}>
                          ₹{item.totalPrice || item.price * item.quantity}
                        </Typography>
                      </Box>
                    ))}
                    {orderData.items.length > 3 && (
                      <Typography variant="caption" color="text.secondary">
                        +{orderData.items.length - 3} more items
                      </Typography>
                    )}
                    <Divider sx={{ my: 1 }} />
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        mt: 1,
                        pt: 1,
                      }}
                    >
                      <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                        Total Amount
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: "bold", color: "#ef4444" }}>
                        ₹{orderData?.totalAmount || 0}
                      </Typography>
                    </Box>
                  </Box>
                </>
              )}
            </CardContent>
          </Card>
        </Grow>

        {/* Call to Action Buttons */}
        <Zoom in timeout={800}>
          <Card sx={{ mb: 3, borderRadius: 3, bgcolor: "#fef3c7" }}>
            <CardContent sx={{ p: 3, textAlign: "center" }}>
              <Typography variant="h6" gutterBottom sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1 }}>
                <RateReview sx={{ color: "#ef4444" }} />
                Love your meal?
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Share your experience and help others make better choices!
              </Typography>
              <Button
                variant="contained"
                size="large"
                startIcon={<Star />}
                onClick={handleReviewItems}
                sx={{
                  bgcolor: "#ef4444",
                  "&:hover": { bgcolor: "#dc2626" },
                  borderRadius: 3,
                  px: 4,
                  py: 1.5,
                }}
              >
                Rate Your Items
              </Button>
            </CardContent>
          </Card>
        </Zoom>

        {/* Action Buttons Grid */}
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <Grow in timeout={900}>
              <Button
                fullWidth
                variant="outlined"
                size="large"
                startIcon={<ShoppingBag />}
                onClick={handleContinueShopping}
                sx={{
                  borderColor: "#ef4444",
                  color: "#ef4444",
                  "&:hover": { borderColor: "#dc2626", bgcolor: "#fef2f2" },
                  py: 1.5,
                  borderRadius: 2,
                }}
              >
                Order Again
              </Button>
            </Grow>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Grow in timeout={1000}>
              <Button
                fullWidth
                variant="outlined"
                size="large"
                startIcon={<AccessTime />}
                onClick={handleViewOrders}
                sx={{
                  borderColor: "#3b82f6",
                  color: "#3b82f6",
                  "&:hover": { borderColor: "#2563eb", bgcolor: "#eff6ff" },
                  py: 1.5,
                  borderRadius: 2,
                }}
              >
                Order History
              </Button>
            </Grow>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Grow in timeout={1100}>
              <Button
                fullWidth
                variant="contained"
                size="large"
                startIcon={<Home />}
                onClick={handleHome}
                sx={{
                  bgcolor: "#22c55e",
                  "&:hover": { bgcolor: "#16a34a" },
                  py: 1.5,
                  borderRadius: 2,
                }}
              >
                Back to Home
              </Button>
            </Grow>
          </Grid>
        </Grid>

        {/* Special Offers Section */}
        <Fade in timeout={1200}>
          <Box sx={{ mt: 4, textAlign: "center" }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              <LocalOffer sx={{ fontSize: 16, verticalAlign: "middle", mr: 0.5 }} />
              Get 10% off on your next order!
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Use code: <Chip label="WELCOMEBACK" size="small" sx={{ fontWeight: "bold", bgcolor: "#fef3c7" }} />
            </Typography>
          </Box>
        </Fade>
      </Container>
    </>
  );
};

export default OrderDelivered;