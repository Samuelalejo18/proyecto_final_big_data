const Registro = require("../models/registros.js"); // Asegúrate de usar la ruta correcta

// Obtener TODOS los registros
// Obtener registros con paginación
const getRegistros = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;   // Página actual
    const limit = parseInt(req.query.limit) || 1000; // Registros por página
    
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

module.exports = { getRegistros, getRegistroByID };
