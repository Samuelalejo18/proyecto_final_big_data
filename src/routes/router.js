const { Router } = require("express");

const router = Router();

// Importar controladores
const {
  getRegistros,
  getRegistroByID,
} = require("../controllers/registrosController.js");

// Rutas
router.get("/getRegistros", getRegistros);

router.get("/getRegistroByID/:id", getRegistroByID);

module.exports = router;
