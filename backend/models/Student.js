import mongoose from "mongoose";

export const COURSES = [
  "Computer Science",
  "Information Technology",
  "Cybersecurity",
  "Electronics",
  "Mechanical Engineering",
  "Business Administration",
];

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: [100, "Name must be 100 characters or fewer"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Enter a valid email address"],
    },
    course: {
      type: String,
      required: [true, "Course is required"],
      enum: { values: COURSES, message: "Choose a valid course" },
    },
  },
  { timestamps: true }
);

export default mongoose.model("Student", studentSchema);
