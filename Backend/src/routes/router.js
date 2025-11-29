const { Router } = require("express");

const router = Router();

// Importar controladores
const  { getRegistros, getRegistroByID ,
  getPorcentajePropinas, getPromedioTarifa,
  getTotalRecaudado,getMetodosPago, getZonasFrecuentes, getDistanciaPromedio, getHeatmapData }
 = require("../controllers/registrosController.js");

// Rutas
router.get("/getRegistros", getRegistros);

router.get("/getRegistroByID/:id", getRegistroByID);

router.get("/porcentajePropinas", getPorcentajePropinas);
router.get("/promedioTarifa", getPromedioTarifa);

router.get("/totalRecaudado", getTotalRecaudado);
router.get("/metodosPago", getMetodosPago);

router.get("/zonasFrecuentes", getZonasFrecuentes);
router.get("/distanciaPromedio", getDistanciaPromedio);

router.get("/heatmap", getHeatmapData);







module.exports = router;
