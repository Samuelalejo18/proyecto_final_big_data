const mongoose = require("mongoose");

const clausterSchema = new mongoose.Schema(
  {
    hour: {
      type: Number,
      required: true
    },
    fare_amount: {
      type: Number,
      required: true
    },
    Cluster: {
      type: Number,
      required: true
    }
  },
  {
    timestamps: false,
    versionKey: false
  }
);

// 👇 tercer parámetro = nombre EXACTO de la colección en MongoDB
module.exports = mongoose.model("Clausterizados", clausterSchema, "Clausterizados");
