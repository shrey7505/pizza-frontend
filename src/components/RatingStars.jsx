import React from "react";
import { Box, Rating, Typography } from "@mui/material";
import { Star, StarBorder } from "@mui/icons-material";

const RatingStars = ({
  rating,
  size = "medium",
  showNumber = true,
  readOnly = true,
}) => {
  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
      <Rating
        value={rating}
        precision={0.5}
        readOnly={readOnly}
        size={size}
        emptyIcon={<StarBorder style={{ opacity: 0.5 }} />}
        icon={<Star style={{ color: "#fbbf24" }} />}
      />
      {showNumber && (
        <Typography variant="body2" color="text.secondary">
          ({rating})
        </Typography>
      )}
    </Box>
  );
};

export default RatingStars;
