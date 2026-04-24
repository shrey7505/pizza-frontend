import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Button,
  Avatar,
  Divider,
  Card,
  CardContent,
  Chip,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Restaurant,
  EmojiEmotions,
  LocalPizza,
  DeliveryDining,
  Agriculture,
  CleaningServices,
  Star,
  ThumbUp,
  History,
  Security,
  TrendingUp,
  Groups,
  Favorite,
  VolunteerActivism,
  Timeline,
  Shield,
  Verified,
} from "@mui/icons-material";

const About = () => {
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const storyPoints = [
    {
      year: "2018",
      title: "The Beginning",
      description: "Started as a small pizza cart in Ahmedabad",
      icon: <LocalPizza />,
    },
    {
      year: "2020",
      title: "First Outlet",
      description: "Opened our first physical store",
      icon: <Restaurant />,
    },
    {
      year: "2022",
      title: "Online Delivery",
      description: "Launched our online delivery platform",
      icon: <DeliveryDining />,
    },
    {
      year: "2024",
      title: "5000+ Orders",
      description: "Served over 5000 happy customers",
      icon: <EmojiEmotions />,
    },
  ];

  const values = [
    {
      icon: <Agriculture sx={{ fontSize: 40 }} />,
      title: "Fresh Ingredients",
      description:
        "We source only the freshest vegetables, cheeses, and meats daily",
      color: "#22c55e",
    },
    {
      icon: <CleaningServices sx={{ fontSize: 40 }} />,
      title: "Hygienic Kitchen",
      description:
        "Our kitchen follows strict hygiene and sanitation standards",
      color: "#3b82f6",
    },
    {
      icon: <DeliveryDining sx={{ fontSize: 40 }} />,
      title: "Fast Delivery",
      description: "Hot pizza delivered to your doorstep within 30 minutes",
      color: "#ef4444",
    },
    {
      icon: <Security sx={{ fontSize: 40 }} />,
      title: "Quality Assurance",
      description: "Every pizza goes through multiple quality checks",
      color: "#8b5cf6",
    },
  ];

  const stats = [
    { value: "5000+", label: "Happy Customers", icon: <EmojiEmotions /> },
    { value: "50+", label: "Pizza Varieties", icon: <LocalPizza /> },
    { value: "30 min", label: "Avg. Delivery Time", icon: <DeliveryDining /> },
    { value: "4.8", label: "Customer Rating", icon: <Star /> },
  ];

  const teamMembers = [
    {
      name: "Rajesh Sharma",
      role: "Founder & Head Chef",
      experience: "15+ years",
      image: "👨‍🍳",
    },
    {
      name: "Priya Patel",
      role: "Operations Manager",
      experience: "8+ years",
      image: "👩‍💼",
    },
    {
      name: "Amit Kumar",
      role: "Head of Delivery",
      experience: "10+ years",
      image: "🚚",
    },
    {
      name: "Neha Singh",
      role: "Customer Happiness",
      experience: "6+ years",
      image: "😊",
    },
  ];

  const achievements = [
    { text: "Best Pizza Chain - 2023", icon: <Verified />, color: "#fbbf24" },
    { text: "Fastest Delivery Award", icon: <Timeline />, color: "#ef4444" },
    { text: "Hygiene Excellence", icon: <Shield />, color: "#22c55e" },
    { text: "Customer Choice Award", icon: <Favorite />, color: "#ec489a" },
  ];

  return (
    <Box sx={{ bgcolor: "#fafafa", minHeight: "100vh" }}>
      {/* Hero Section */}
      <Box
        sx={{
          background: "linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)",
          color: "white",
          py: { xs: 6, md: 10 },
          textAlign: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <Container maxWidth="lg">
          <Typography
            variant="h1"
            sx={{
              fontSize: { xs: 36, md: 56 },
              fontWeight: "bold",
              mb: 2,
            }}
          >
            Our Story 🍕
          </Typography>
          <Typography
            variant="h6"
            sx={{
              fontSize: { xs: 16, md: 20 },
              opacity: 0.95,
              maxWidth: 700,
              mx: "auto",
              mb: 4,
            }}
          >
            From a small pizza cart to your favorite pizza destination - serving
            happiness since 2018
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate("/menu")}
            sx={{
              bgcolor: "white",
              color: "#ef4444",
              px: 4,
              py: 1.5,
              "&:hover": { bgcolor: "#fef3c7", transform: "scale(1.05)" },
              transition: "transform 0.2s",
            }}
          >
            Explore Our Menu
          </Button>
        </Container>

        {/* Decorative elements */}
        <Box
          sx={{
            position: "absolute",
            bottom: -20,
            left: 0,
            right: 0,
            height: 40,
            bgcolor: "#fafafa",
            borderRadius: "50% 50% 0 0",
          }}
        />
      </Box>

      <Container maxWidth="lg" sx={{ py: 6 }}>
        {/* Our Journey Timeline */}
        <Box sx={{ mb: 6 }}>
          <Typography
            variant="h4"
            sx={{ fontWeight: "bold", textAlign: "center", mb: 2 }}
          >
            Our Journey
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ textAlign: "center", mb: 5, maxWidth: 600, mx: "auto" }}
          >
            A timeline of our growth and dedication to serving the best pizza
          </Typography>

          <Grid container spacing={3}>
            {storyPoints.map((point, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Paper
                  sx={{
                    p: 3,
                    textAlign: "center",
                    height: "100%",
                    transition: "transform 0.2s",
                    "&:hover": { transform: "translateY(-8px)" },
                    position: "relative",
                    overflow: "visible",
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: "#ef4444",
                      width: 60,
                      height: 60,
                      mx: "auto",
                      mb: 2,
                    }}
                  >
                    {point.icon}
                  </Avatar>
                  <Chip
                    label={point.year}
                    size="small"
                    sx={{
                      position: "absolute",
                      top: -12,
                      left: "50%",
                      transform: "translateX(-50%)",
                      bgcolor: "#ef4444",
                      color: "white",
                      fontWeight: "bold",
                    }}
                  />
                  <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
                    {point.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {point.description}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Stats Section */}
        <Box
          sx={{
            bgcolor: "#fef3c7",
            borderRadius: 4,
            p: { xs: 3, md: 5 },
            mb: 6,
          }}
        >
          <Grid container spacing={3}>
            {stats.map((stat, index) => (
              <Grid item xs={6} sm={3} key={index}>
                <Box sx={{ textAlign: "center" }}>
                  <Avatar
                    sx={{
                      bgcolor: "#ef4444",
                      width: 60,
                      height: 60,
                      mx: "auto",
                      mb: 2,
                    }}
                  >
                    {stat.icon}
                  </Avatar>
                  <Typography
                    variant="h3"
                    sx={{ fontWeight: "bold", color: "#ef4444" }}
                  >
                    {stat.value}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {stat.label}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Our Values */}
        <Box sx={{ mb: 6 }}>
          <Typography
            variant="h4"
            sx={{ fontWeight: "bold", textAlign: "center", mb: 2 }}
          >
            Our Values
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ textAlign: "center", mb: 5, maxWidth: 600, mx: "auto" }}
          >
            What makes us different and keeps our customers coming back
          </Typography>

          <Grid container spacing={3}>
            {values.map((value, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card
                  sx={{
                    height: "100%",
                    textAlign: "center",
                    p: 2,
                    transition: "transform 0.2s",
                    "&:hover": { transform: "translateY(-8px)" },
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: `${value.color}20`,
                      color: value.color,
                      width: 70,
                      height: 70,
                      mx: "auto",
                      mb: 2,
                    }}
                  >
                    {value.icon}
                  </Avatar>
                  <Typography variant="h6" fontWeight="bold" sx={{ mb: 1 }}>
                    {value.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {value.description}
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Meet the Team */}
        <Box sx={{ mb: 6 }}>
          <Typography
            variant="h4"
            sx={{ fontWeight: "bold", textAlign: "center", mb: 2 }}
          >
            Meet Our Team
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ textAlign: "center", mb: 5, maxWidth: 600, mx: "auto" }}
          >
            The passionate people behind your delicious pizzas
          </Typography>

          <Grid container spacing={3}>
            {teamMembers.map((member, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Card
                  sx={{
                    textAlign: "center",
                    p: 3,
                    transition: "transform 0.2s",
                    "&:hover": { transform: "translateY(-8px)" },
                  }}
                >
                  <Avatar
                    sx={{
                      bgcolor: "#fef3c7",
                      fontSize: 48,
                      width: 100,
                      height: 100,
                      mx: "auto",
                      mb: 2,
                    }}
                  >
                    {member.image}
                  </Avatar>
                  <Typography variant="h6" fontWeight="bold">
                    {member.name}
                  </Typography>
                  <Typography variant="body2" color="error" sx={{ mb: 1 }}>
                    {member.role}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {member.experience} experience
                  </Typography>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Achievements */}
        <Box sx={{ mb: 6 }}>
          <Typography
            variant="h4"
            sx={{ fontWeight: "bold", textAlign: "center", mb: 2 }}
          >
            Our Achievements
          </Typography>
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{ textAlign: "center", mb: 5, maxWidth: 600, mx: "auto" }}
          >
            Recognitions and awards that make us proud
          </Typography>

          <Grid container spacing={2} justifyContent="center">
            {achievements.map((achievement, index) => (
              <Grid item xs={12} sm={6} md={3} key={index}>
                <Paper
                  sx={{
                    p: 2,
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    bgcolor: `${achievement.color}10`,
                    borderLeft: `4px solid ${achievement.color}`,
                  }}
                >
                  <Avatar sx={{ bgcolor: achievement.color, color: "white" }}>
                    {achievement.icon}
                  </Avatar>
                  <Typography variant="body2" fontWeight="bold">
                    {achievement.text}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Call to Action */}
        <Paper
          sx={{
            p: 5,
            textAlign: "center",
            background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
            color: "white",
            borderRadius: 4,
          }}
        >
          <Typography variant="h5" gutterBottom fontWeight="bold">
            Ready to Taste the Best Pizza in Town?
          </Typography>
          <Typography variant="body1" sx={{ mb: 3, opacity: 0.95 }}>
            Join thousands of happy customers who love our pizza
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate("/menu")}
            sx={{
              bgcolor: "white",
              color: "#ef4444",
              px: 4,
              py: 1.5,
              "&:hover": { bgcolor: "#fef3c7", transform: "scale(1.05)" },
              transition: "transform 0.2s",
            }}
          >
            Order Now 🍕
          </Button>
        </Paper>
      </Container>
    </Box>
  );
};

export default About;
