const Clausterizados = require("../models/cluster.js");


// Obtener TODOS los registros
// Obtener registros con paginación
// Obtener clusters con paginación
const getClusters = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 25;

    const skip = (page - 1) * limit;

    const registros = await Clausterizados.find()
      .skip(skip)
      .limit(limit);

    const total = await Clausterizados.countDocuments();

    res.json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data: registros,
    });

  } catch (error) {
    res.status(500).json({
      message: "Error al traer los datos clusterizados",
      error: error.message
    });
  }
};

// Obtener porcentaje de viajes con propina
// Obtener porcentaje de cada cluster
const getPorcentajeClusters = async (req, res) => {
  try {
    const total = await Clausterizados.countDocuments();

    const agrupacion = await Clausterizados.aggregate([
      { 
        $group: { 
          _id: "$Cluster", 
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          Cluster: "$_id",
          count: 1,
          percentage: {
            $multiply: [{ $divide: ["$count", total] }, 100]
          },
          _id: 0
        }
      }
    ]);

    res.json({
      total,
      clusters: agrupacion
    });

  } catch (error) {
    res.status(500).json({
      message: "Error al calcular porcentaje por cluster",
      error: error.message
    });
  }
};



// Promedio de fare_amount por cluster
const getPromedioTarifaPorCluster = async (req, res) => {
  try {
    const data = await Clausterizados.aggregate([
      {
        $group: {
          _id: "$Cluster",
          promedio: { $avg: "$fare_amount" }
        }
      },
      {
        $project: {
          Cluster: "$_id",
          promedio: { $round: ["$promedio", 2] },
          _id: 0
        }
      }
    ]);

    res.json(data);

  } catch (error) {
    res.status(500).json({
      message: "Error al calcular promedio de tarifa por cluster",
      error: error.message
    });
  }
};

// Promedio de fare_amount por hora
const getPromedioHora = async (req, res) => {
  try {
    const data = await Clausterizados.aggregate([
      {
        $group: {
          _id: "$hour",
          promedio: { $avg: "$fare_amount" }
        }
      },
      {
        $project: {
          hour: "$_id",
          promedio: { $round: ["$promedio", 2] },
          _id: 0
        }
      },
      { $sort: { hour: 1 } }
    ]);

    res.json(data);

  } catch (error) {
    res.status(500).json({
      message: "Error al calcular promedio por hora",
      error: error.message
    });
  }
};


module.exports = {
  getClusters,
  getPorcentajeClusters,
  getPromedioTarifaPorCluster,
  getPromedioHora
};
