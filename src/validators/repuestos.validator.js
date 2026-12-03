export const CATEGORIAS = ["Encendido", "Filtros", "Frenos", "Motor", "Suspensión", "Tornillería"];
export const ESTADOS = ["activo", "inactivo"];

const texto = (etiqueta, max, requerido = true) => (valor) => {
  const obligatorio = `${etiqueta} es ${etiqueta.startsWith("La ") ? "obligatoria" : "obligatorio"}.`;
  if (valor === undefined || valor === null || valor === "") {
    return requerido ? { error: obligatorio } : { valor: null };
  }
  if (typeof valor !== "string") return { error: `${etiqueta} debe ser texto.` };
  const limpio = valor.trim();
  if (limpio === "") return requerido ? { error: obligatorio } : { valor: null };
  if (limpio.length > max) return { error: `${etiqueta} no puede superar ${max} caracteres.` };
  return { valor: limpio };
};

// Una regla por campo. Cada una devuelve { valor } o { error }.
const REGLAS = {
  sku: (valor) => {
    const r = texto("El SKU", 30)(valor);
    if (r.error) return r;
    if (r.valor.length < 3) return { error: "El SKU debe tener al menos 3 caracteres." };
    return { valor: r.valor.toUpperCase() };
  },
  nombre: texto("El nombre", 100),
  categoria: (valor) => {
    if (!CATEGORIAS.includes(valor)) {
      return { error: `Selecciona una categoría válida (${CATEGORIAS.join(", ")}).` };
    }
    return { valor };
  },
  marca: texto("La marca", 60),
  compatibilidad: texto("La compatibilidad", 150),
  precio: (valor) => {
    if (typeof valor !== "number" || !Number.isFinite(valor) || valor <= 0) {
      return { error: "Ingresa un valor numérico mayor que 0. Ejemplo: 38000." };
    }
    return { valor };
  },
  stock: (valor) => {
    if (!Number.isInteger(valor) || valor < 0) {
      return { error: "La cantidad debe ser un entero de 0 o más." };
    }
    return { valor };
  },
  stock_minimo: (valor) => {
    if (!Number.isInteger(valor) || valor < 0) {
      return { error: "El stock mínimo debe ser un entero de 0 o más." };
    }
    return { valor };
  },
  ubicacion: texto("La ubicación", 60),
  proveedor: texto("El proveedor", 100),
  descripcion: texto("La descripción", 2000, false),
  estado: (valor) => {
    if (!ESTADOS.includes(valor)) return { error: "El estado debe ser activo o inactivo." };
    return { valor };
  },
  foto: texto("La foto", 255, false),
};

// Campos opcionales y su valor por defecto cuando no se envían (POST / PUT).
const POR_DEFECTO = { descripcion: null, estado: "activo", foto: null };

// parcial = false -> POST y PUT (todos los obligatorios deben venir)
// parcial = true  -> PATCH (solo se validan los campos enviados)
// Devuelve { errores, datos }: errores es { campo: mensaje }, uno por campo.
export function validarRepuesto(body, parcial = false) {
  const errores = {};
  const datos = {};

  for (const [campo, regla] of Object.entries(REGLAS)) {
    const valor = body[campo];

    if (valor === undefined) {
      if (parcial) continue;
      if (campo in POR_DEFECTO) {
        datos[campo] = POR_DEFECTO[campo];
        continue;
      }
    }

    const resultado = regla(valor);
    if (resultado.error) errores[campo] = resultado.error;
    else datos[campo] = resultado.valor;
  }

  if (parcial && Object.keys(errores).length === 0 && Object.keys(datos).length === 0) {
    errores._general = "Envía al menos un campo para actualizar.";
  }

  return { errores, datos };
}
