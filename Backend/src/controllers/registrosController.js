const Registro = require("../models/registros.js"); // Asegúrate de usar la ruta correcta

// Obtener TODOS los registros
// Obtener registros con paginación
const getRegistros = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;   // Página actual
    const limit = parseInt(req.query.limit) || 25; // Registros por página
    
    const skip = (page - 1) * limit;

    // Traer solo 100 items, no todo el millón
    const registros = await Registro.find()
      .skip(skip)
      .limit(limit);

    // Total de registros (solo se calcula cuando el cliente lo pide)
    const total = await Registro.countDocuments();

    res.json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data: registros,
    });

  } catch (error) {
    res.status(500).json({
      message: "Error al traer los registros",
      error: error.message
    });
  }
};


// Obtener porcentaje de viajes con propina
const getPorcentajePropinas = async (req, res) => {
  try {
    // Total de viajes
    const totalTrips = await Registro.countDocuments();

    // Viajes donde tip_amount > 0
    const tripsWithTip = await Registro.countDocuments({
      tip_amount: { $gt: 0 }
    });

    // Calcular porcentaje
    const percentage = totalTrips > 0 
      ? ((tripsWithTip / totalTrips) * 100).toFixed(2)
      : 0;

    res.json({
      totalTrips,
      tripsWithTip,
      percentage: Number(percentage)
    });

  } catch (error) {
    res.status(500).json({
      message: "Error al calcular el porcentaje de propinas",
      error: error.message
    });
  }
}; 


// Obtener el promedio del total_amount por viaje
const getPromedioTarifa = async (req, res) => {
  try {
    const result = await Registro.aggregate([
      {
        $group: {
          _id: null,
          avgFare: { $avg: "$total_amount" },
          totalTrips: { $sum: 1 }
        }
      }
    ]);

    if (!result.length) {
      return res.json({ avgFare: 0, totalTrips: 0 });
    }

    res.json({
      totalTrips: result[0].totalTrips,
      avgFare: Number(result[0].avgFare.toFixed(2))
    });

  } catch (error) {
    res.status(500).json({
      message: "Error al calcular el promedio de tarifa",
      error: error.message
    });
  }
};

// Obtener la suma total recaudada (total_amount)
const getTotalRecaudado = async (req, res) => {
  try {
    const result = await Registro.aggregate([
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$total_amount" },
          totalTrips: { $sum: 1 }
        }
      }
    ]);

    if (!result.length) {
      return res.json({ totalRevenue: 0, totalTrips: 0 });
    }

    res.json({
      totalTrips: result[0].totalTrips,
      totalRevenue: Number(result[0].totalRevenue.toFixed(2))
    });

  } catch (error) {
    res.status(500).json({
      message: "Error al calcular el total recaudado",
      error: error.message
    });
  }
};

// Obtener estadísticas por método de pago
const getMetodosPago = async (req, res) => {
  try {
    // Tabla de traducciones de payment_type
    const paymentLabels = {
      1: "Credit Card",
      2: "Cash",
      3: "No Charge",
      4: "Dispute",
      5: "Unknown",
      6: "Voided Trip"
    };

    // Agrupar por tipo de pago
    const result = await Registro.aggregate([
      {
        $group: {
          _id: "$payment_type",
          count: { $sum: 1 }
        }
      }
    ]);

    // Total de viajes para calcular porcentaje
    const totalTrips = await Registro.countDocuments();

    // Formato de respuesta
    const formatted = result.map(item => ({
      payment_type: item._id,
      method: paymentLabels[item._id] || "Undefined",
      count: item.count,
      percentage: Number(((item.count / totalTrips) * 100).toFixed(2))
    }));

    res.json({
      totalTrips,
      methods: formatted
    });

  } catch (error) {
    res.status(500).json({
      message: "Error al obtener estadísticas por método de pago",
      error: error.message
    });
  }
};


// Obtener registro por ID
const getRegistroByID = async (req, res) => {
  try {
    const { id } = req.params;
    const registro = await Registro.findById(id);

    if (!registro) {
      return res.status(404).json({
        message: "Registro no encontrado"
      });
    }

    res.json(registro);
  } catch (error) {
    res.status(500).json({
      message: "Error al traer el registro por ID",
      error: error.message
    });
  }
};

// Zonas más frecuentes
const getZonasFrecuentes = async (req, res) => {
  try {
    const result = await Registro.aggregate([
      {
        $group: {
          _id: {
            lat: "$pickup_latitude",
            lng: "$pickup_longitude"
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } },
      { $limit: 20 } // Top 20 puntos
    ]);

    res.json(result);

  } catch (error) {
    res.status(500).json({
      message: "Error obteniendo zonas frecuentes",
      error: error.message
    });
  }
};


// Función Haversine (km)
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Radio de la tierra en km
  const toRad = x => (x * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // km
}

// Distancia promedio del dataset
const getDistanciaPromedio = async (req, res) => {
  try {
    const registros = await Registro.find({}, {
      pickup_latitude: 1,
      pickup_longitude: 1,
      dropoff_latitude: 1,
      dropoff_longitude: 1
    }).limit(20000); // evitar traer los 1M (puedes ajustar)

    let total = 0;

    for (let r of registros) {
      total += haversineDistance(
        r.pickup_latitude,
        r.pickup_longitude,
        r.dropoff_latitude,
        r.dropoff_longitude
      );
    }

    const avgDistance = total / registros.length;

    res.json({
      totalRegistrosUsados: registros.length,
      averageDistance_km: Number(avgDistance.toFixed(2)),
      averageDistance_miles: Number((avgDistance * 0.621371).toFixed(2))
    });

  } catch (error) {
    res.status(500).json({
      message: "Error calculando distancia promedio",
      error: error.message
    });
  }
};

// Heatmap data
const getHeatmapData = async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50000; // evitar sobrecarga

    const registros = await Registro.find({}, {
      pickup_latitude: 1,
      pickup_longitude: 1
    }).limit(limit);

    const heatmap = registros.map(r => ({
      lat: r.pickup_latitude,
      lng: r.pickup_longitude,
      weight: 1 // puedes usar cantidad o tip_amount
    }));

    res.json({ total: heatmap.length, points: heatmap });

  } catch (error) {
    res.status(500).json({
      message: "Error generando heatmap",
      error: error.message
    });
  }
};




module.exports = { getRegistros, getRegistroByID ,
  getPorcentajePropinas, getPromedioTarifa,
  getTotalRecaudado,getMetodosPago, getZonasFrecuentes, getDistanciaPromedio ,getHeatmapData};
