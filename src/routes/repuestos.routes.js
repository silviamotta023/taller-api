import { Router } from "express";
import { db } from "../db.js";
import { verificarToken } from "../middlewares/auth.middleware.js";
import { parsearId, responder400, asyncHandler } from "../utils.js";
import { validarRepuesto } from "../validators/repuestos.validator.js";

const router = Router();

const COLUMNAS =
  "id, sku, nombre, categoria, marca, compatibilidad, precio, stock, stock_minimo, ubicacion, proveedor, descripcion, estado, foto";

// MySQL devuelve DECIMAL como texto; lo convertimos a número.
const formatear = (fila) => ({ ...fila, precio: Number(fila.precio) });

async function buscarPorId(id) {
  const [filas] = await db.execute(`SELECT ${COLUMNAS} FROM repuestos WHERE id = ?`, [id]);
  return filas[0] ? formatear(filas[0]) : null;
}

const noEncontrado = (res) => res.status(404).json({ error: "Repuesto no encontrado" });

// Si el SKU ya existe, lo reportamos como error del campo sku (400)
function esSkuDuplicado(err) {
  return err.code === "ER_DUP_ENTRY" && /sku/i.test(err.sqlMessage ?? "");
}
const errorSkuDuplicado = { sku: "Ya existe un repuesto con ese SKU. Usa un código distinto." };

// GET /repuestos
router.get(
  "/",
  asyncHandler(async (req, res) => {
    const [filas] = await db.execute(`SELECT ${COLUMNAS} FROM repuestos ORDER BY id DESC`);
    res.status(200).json(filas.map(formatear));
  })
);

// GET /repuestos/:id
router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = parsearId(req.params.id);
    if (id === null) return noEncontrado(res);

    const repuesto = await buscarPorId(id);
    if (!repuesto) return noEncontrado(res);

    res.status(200).json(repuesto);
  })
);

// POST /repuestos
router.post(
  "/",
  verificarToken,
  asyncHandler(async (req, res) => {
    const { errores, datos } = validarRepuesto(req.body ?? {});
    if (Object.keys(errores).length > 0) return responder400(res, errores);

    try {
      const [resultado] = await db.execute(
        `INSERT INTO repuestos
         (sku, nombre, categoria, marca, compatibilidad, precio, stock, stock_minimo, ubicacion, proveedor, descripcion, estado, foto)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          datos.sku, datos.nombre, datos.categoria, datos.marca, datos.compatibilidad,
          datos.precio, datos.stock, datos.stock_minimo, datos.ubicacion, datos.proveedor,
          datos.descripcion, datos.estado, datos.foto,
        ]
      );
      res.status(201).json(await buscarPorId(resultado.insertId));
    } catch (err) {
      if (esSkuDuplicado(err)) return responder400(res, errorSkuDuplicado);
      throw err;
    }
  })
);

// PUT /repuestos/:id  (reemplaza el registro completo)
router.put(
  "/:id",
  verificarToken,
  asyncHandler(async (req, res) => {
    const id = parsearId(req.params.id);
    if (id === null) return noEncontrado(res);

    const { errores, datos } = validarRepuesto(req.body ?? {});
    if (Object.keys(errores).length > 0) return responder400(res, errores);

    if (!(await buscarPorId(id))) return noEncontrado(res);

    try {
      await db.execute(
        `UPDATE repuestos SET sku = ?, nombre = ?, categoria = ?, marca = ?, compatibilidad = ?,
         precio = ?, stock = ?, stock_minimo = ?, ubicacion = ?, proveedor = ?,
         descripcion = ?, estado = ?, foto = ? WHERE id = ?`,
        [
          datos.sku, datos.nombre, datos.categoria, datos.marca, datos.compatibilidad,
          datos.precio, datos.stock, datos.stock_minimo, datos.ubicacion, datos.proveedor,
          datos.descripcion, datos.estado, datos.foto, id,
        ]
      );
    } catch (err) {
      if (esSkuDuplicado(err)) return responder400(res, errorSkuDuplicado);
      throw err;
    }

    res.status(200).json(await buscarPorId(id));
  })
);

// PATCH /repuestos/:id  (solo los campos enviados)
router.patch(
  "/:id",
  verificarToken,
  asyncHandler(async (req, res) => {
    const id = parsearId(req.params.id);
    if (id === null) return noEncontrado(res);

    const { errores, datos } = validarRepuesto(req.body ?? {}, true);
    if (Object.keys(errores).length > 0) return responder400(res, errores);

    if (!(await buscarPorId(id))) return noEncontrado(res);

    // Los nombres de columna salen de las reglas del validador, no del cliente.
    const campos = Object.keys(datos);
    const sets = campos.map((c) => `${c} = ?`).join(", ");

    try {
      await db.execute(`UPDATE repuestos SET ${sets} WHERE id = ?`, [
        ...campos.map((c) => datos[c]),
        id,
      ]);
    } catch (err) {
      if (esSkuDuplicado(err)) return responder400(res, errorSkuDuplicado);
      throw err;
    }

    res.status(200).json(await buscarPorId(id));
  })
);

// DELETE /repuestos/:id
router.delete(
  "/:id",
  verificarToken,
  asyncHandler(async (req, res) => {
    const id = parsearId(req.params.id);
    if (id === null) return noEncontrado(res);

    const [resultado] = await db.execute("DELETE FROM repuestos WHERE id = ?", [id]);
    if (resultado.affectedRows === 0) return noEncontrado(res);

    res.status(204).send();
  })
);

export default router;
