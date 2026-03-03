// R-Stratos — MongoDB Schema (Alternative to PostgreSQL)
// Using Mongoose ODL definitions

import mongoose from "mongoose";

const { Schema } = mongoose;

// ════════════════════════════════════════════════
// LOCATION SCHEMA
// ════════════════════════════════════════════════
const locationSchema = new Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ["country", "city", "region"], required: true },
  countryCode: { type: String, maxlength: 2 },
  countryName: String,
  capital: String,
  coords: {
    type: { type: String, default: "Point" },
    coordinates: [Number], // [lng, lat] — GeoJSON order
  },
  population: Number,
  areaKm2: Number,
  timezone: String,
  region: String,
  subregion: String,
  languages: Schema.Types.Mixed,
  currencies: Schema.Types.Mixed,
  flagUrl: String,
}, { timestamps: true });

locationSchema.index({ name: 1, type: 1 }, { unique: true });
locationSchema.index({ coords: "2dsphere" });
locationSchema.index({ countryCode: 1 });

// ════════════════════════════════════════════════
// EVENT SCHEMA
// ════════════════════════════════════════════════
const eventSchema = new Schema({
  externalId: { type: String, unique: true, sparse: true },
  title: { type: String, required: true },
  description: String,
  url: String,
  category: {
    type: String,
    enum: ["conflict", "political", "economic", "disaster", "general"],
    default: "general",
  },
  source: {
    name: String,
    url: String,
  },
  locationName: String,
  countryCode: String,
  coords: {
    type: { type: String, default: "Point" },
    coordinates: [Number],
  },
  publishedAt: Date,
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours
    index: { expireAfterSeconds: 0 }, // MongoDB TTL index
  },
  relevance: { type: Number, min: 0, max: 1, default: 0 },
  sentiment: { type: Number, min: -1, max: 1, default: 0 },
  tags: [String],
}, { timestamps: true });

eventSchema.index({ countryCode: 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ publishedAt: -1 });
eventSchema.index({ coords: "2dsphere" });

// ════════════════════════════════════════════════
// WEATHER CACHE SCHEMA
// ════════════════════════════════════════════════
const weatherCacheSchema = new Schema({
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  locationName: String,
  currentData: Schema.Types.Mixed,
  forecastData: [Schema.Types.Mixed],
  alertsData: [Schema.Types.Mixed],
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 30 * 60 * 1000), // 30 min
    index: { expireAfterSeconds: 0 },
  },
}, { timestamps: true });

weatherCacheSchema.index({ lat: 1, lng: 1 }, { unique: true });

// ════════════════════════════════════════════════
// WEBCAM SCHEMA
// ════════════════════════════════════════════════
const webcamSchema = new Schema({
  externalId: { type: String, unique: true, sparse: true },
  title: { type: String, required: true },
  city: String,
  countryCode: String,
  coords: {
    type: { type: String, default: "Point" },
    coordinates: [Number],
  },
  embedUrl: String,
  pageUrl: { type: String, required: true },
  source: String,
  camType: { type: String, enum: ["live", "timelapse", "static", "external"] },
  isActive: { type: Boolean, default: true },
  lastVerified: Date,
  tags: [String],
}, { timestamps: true });

webcamSchema.index({ coords: "2dsphere" });
webcamSchema.index({ countryCode: 1 });
webcamSchema.index({ isActive: 1 });

// ════════════════════════════════════════════════
// EXPORTS
// ════════════════════════════════════════════════
export const Location = mongoose.model("Location", locationSchema);
export const Event = mongoose.model("Event", eventSchema);
export const WeatherCache = mongoose.model("WeatherCache", weatherCacheSchema);
export const Webcam = mongoose.model("Webcam", webcamSchema);

// Connection helper
export async function connectMongo(uri) {
  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
    maxPoolSize: 10,
  });
  console.log(`[MongoDB] Connected: ${conn.connection.host}`);
  return conn;
}
