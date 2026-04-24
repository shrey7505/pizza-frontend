import API_URL from "../config/api";

export const fetchShopSettings = async () => {
  try {
    const response = await fetch(`${API_URL}/shop-settings`);
    const data = await response.json();
    if (data.success) {
      return data.data;
    }
    throw new Error("Failed to fetch shop settings");
  } catch (error) {
    console.error("Error fetching shop settings:", error);
    return null;
  }
};
