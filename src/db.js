const mongoose = require("mongoose");
require("dotenv").config();
const { URI_MONGO } = process.env;

module.exports = async () => {
  try {
    await mongoose.connect(URI_MONGO, {
      dbName: "ProyectoBD"   // 👈 Aseguramos la base correcta
    });

    console.log("🔥 Conectado a MongoDB → DB:", mongoose.connection.name);

  } catch (err) {
    console.log("❌ Error al conectar a la base de datos:", err);
  }
};
