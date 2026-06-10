import mongoose from "mongoose";

const clientSchema =
  new mongoose.Schema(
    {
      client_id: {
        type: Number,
        required: true,
        unique: true,
        index: true,
      },

      full_name: {
        type: String,
        required: true,
        index: true,
      },

      email: {
        type: String,
        required: true,
        unique: true,
        index: true,
      },

      mobile: {
        type: String,
        // required: true,
      },

      city: {
        type: String,
        index: true,
      },

      state: String,

      age: Number,

      gender: String,

      occupation: String,

      health_condition: String,

      beauty_goal: String,

      password: {
        type: String,
        required: true,
      },
    },

    {
      timestamps: true,
    }
  );

const Client = mongoose.model(
  "Client",
  clientSchema
);

export default Client;