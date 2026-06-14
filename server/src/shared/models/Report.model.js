import mongoose from "mongoose";

// Sub-schema for detected posture issues
const issueSchema = new mongoose.Schema(
  {
    issueName: { type: String, required: true },
    severity: { type: String, enum: ["Low", "Medium", "High"], required: true },
    confidenceScore: { type: Number, required: true },
  },
  { _id: false },
); // _id false taaki in sub-items ki alag se ID na bane

// Sub-schema for recommended exercises
const recommendationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["Exercise", "Yoga", "Stretch", "Medical Reference"],
      required: true,
    },
    name: { type: String, required: true },
    duration: { type: String },
    sets: { type: String },
  },
  { _id: false },
);

const reportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // Refers to the User model
      required: true,
    },
    overallScore: {
      type: Number,
      required: true,
    },
    snapshotUrl: {
      type: String, // Storing base64 image representation here
    },
    detectedIssues: [issueSchema],
    recommendations: [recommendationSchema],
    landmarks: {
      type: Array,
    },
    angles: {
      type: mongoose.Schema.Types.Mixed,
    },
  },
  { timestamps: true },
);

// Indexing: Yeh database query ko fast banata hai jab hum kisi user ki history nikalenge
reportSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("Report", reportSchema);
