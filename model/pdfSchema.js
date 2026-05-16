const { Schema, model } = require("mongoose");

const questionSchema = new Schema({
  text: { type: String },
  options: [
    {
      label: { type: String, enum: ["A", "B", "C", "D"] },
      text: { type: String },
    },
  ],
  correct_answer: { type: String, enum: ["A", "B", "C", "D"], default: "A" },
});

const pdfSchema = new Schema({
  title: { type: String, required: true },
  file_path: { type: String, required: true },
  questions: [questionSchema],
  total_questions: { type: Number, default: 0 },
  is_active: { type: Boolean, default: true },
}, { timestamps: true });

const Pdf = model("Pdf", pdfSchema);
module.exports = { Pdf };
