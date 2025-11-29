const mongoose = require("mongoose");

const registroSchema = new mongoose.Schema(
  {
    VendorID: Number,
    tpep_pickup_datetime: Date,
    tpep_dropoff_datetime: Date,
    passenger_count: Number,
    trip_distance: Number,
    pickup_longitude: Number,
    pickup_latitude: Number,
    RatecodeID: Number,
    store_and_fwd_flag: String,
    dropoff_longitude: Number,
    dropoff_latitude: Number,
    payment_type: Number,
    fare_amount: Number,
    extra: Number,
    mta_tax: Number,
    tip_amount: Number,
    tolls_amount: Number,
    improvement_surcharge: Number,
    total_amount: Number
  },
  {
    timestamps: false,
    versionKey: false
  }
);

// 👇👇👇 AQUÍ el fix importante
module.exports = mongoose.model("Registros", registroSchema, "Registros");
