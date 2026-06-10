import mongoose from "mongoose";

const reportSchema =
  new mongoose.Schema(
    {
      report_id: {
        type: String,
        required: true,
        unique: true,
        index: true,
      },

      client_id: {
        type: Number,
        required: true,
        index: true,
      },

      report_date: {
        type: Date,
        index: true,
      },

      hemoglobin: Number,

      vitamin_d: Number,

      cholesterol: Number,

      blood_sugar_fasting:
        Number,

      creatinine: Number,

      urine_protein: String,

      bmi: Number,

      doctor_notes: String,
    },

    {
      timestamps: true,
    }
  );

const Report = mongoose.model(
  "Report",
  reportSchema
);

export default Report;