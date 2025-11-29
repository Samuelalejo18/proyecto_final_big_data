const { Router } = require("express");

const router = Router();

// Importar controladores
const { 
  getClusters,
  getPorcentajeClusters,
  getPromedioTarifaPorCluster,
  getPromedioHora
} = require("../controllers/clusterController.js");


// ===== RUTAS PARA LOS DATOS CLUSTERIZADOS =====

// Paginación de clusters (igual a getRegistros pero con cluster)
router.get("/clusters", getClusters);

// Porcentaje de cada cluster
router.get("/clusters/porcentajes", getPorcentajeClusters);

// Promedio de tarifas por cluster
router.get("/clusters/promedio-tarifa", getPromedioTarifaPorCluster);

// Promedio de tarifa por hora
router.get("/clusters/promedio-hora", getPromedioHora);






module.exports = router;
