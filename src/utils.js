// Utilidades compartidas por las rutas.

export function parsearId(valor) {
  const id = Number(valor);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// 400 con un mensaje por cada campo con error:
// { error: "Datos inválidos", errores: { sku: "...", precio: "..." } }
export function responder400(res, errores) {
  return res.status(400).json({ error: "Datos inválidos", errores });
}

// Envuelve handlers async para que Express reciba los errores con next().
export function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}
