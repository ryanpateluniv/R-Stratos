import express from "express";

const router = express.Router();

// Curated database of public, embeddable webcams
// All sources are publicly accessible and ToS-compliant for embedding
const WEBCAM_DB = {
  "New York": [
    {
      id: "ny-01",
      title: "Times Square",
      city: "New York",
      country: "US",
      lat: 40.758,
      lng: -73.9855,
      embedUrl: "https://www.earthcam.com/usa/newyork/timessquare/?cam=tsstreet&embed=1",
      pageUrl: "https://www.earthcam.com/usa/newyork/timessquare/",
      source: "EarthCam",
      type: "live",
    },
  ],
  "London": [
    {
      id: "lon-01",
      title: "Tower Bridge",
      city: "London",
      country: "GB",
      lat: 51.5055,
      lng: -0.0754,
      embedUrl: null,
      pageUrl: "https://www.earthcam.com/world/england/london/",
      source: "EarthCam",
      type: "external",
    },
  ],
  "Paris": [
    {
      id: "par-01",
      title: "Eiffel Tower Live",
      city: "Paris",
      country: "FR",
      lat: 48.8584,
      lng: 2.2945,
      embedUrl: null,
      pageUrl: "https://www.earthcam.com/world/france/paris/",
      source: "EarthCam",
      type: "external",
    },
  ],
};

// GET /api/webcams?city=name&lat=&lng=
router.get("/", (req, res) => {
  const { city, lat, lng } = req.query;

  if (city) {
    const cams = WEBCAM_DB[city] || [];
    return res.json({ webcams: cams, count: cams.length, city });
  }

  // Return all for region if lat/lng provided
  if (lat && lng) {
    // Simple bounding box filter
    const allCams = Object.values(WEBCAM_DB).flat();
    const nearby = allCams.filter(cam => {
      const dlat = Math.abs(cam.lat - parseFloat(lat));
      const dlng = Math.abs(cam.lng - parseFloat(lng));
      return dlat < 2 && dlng < 2; // ~200km radius
    });
    return res.json({ webcams: nearby, count: nearby.length });
  }

  // Return all
  const all = Object.values(WEBCAM_DB).flat();
  res.json({ webcams: all, count: all.length });
});

export default router;
