import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { db } from "../db.js";
import { asyncHandler, responder400 } from "../utils.js";
import { validarRegistro, validarLogin } from "../validators/auth.validator.js";

const router = Router();

// POST /registro -> guarda el HASH de la clave, nunca la clave
router.post(
  "/registro",
  asyncHandler(async (req, res) => {
    const { errores, datos } = validarRegistro(req.body ?? {});
    if (Object.keys(errores).length > 0) return responder400(res, errores);

    const hash = await bcrypt.hash(datos.password, 10);

    try {
      const [resultado] = await db.execute(
        "INSERT INTO usuarios (email, password) VALUES (?, ?)",
        [datos.email, hash]
      );
      res.status(201).json({ id: resultado.insertId, email: datos.email });
    } catch (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return responder400(res, { email: "Ese correo ya está registrado." });
      }
      throw err;
    }
  })
);

// POST /login -> entrega el token JWT
router.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { errores, datos } = validarLogin(req.body ?? {});
    if (Object.keys(errores).length > 0) return responder400(res, errores);

    const [filas] = await db.execute(
      "SELECT id, email, password, rol FROM usuarios WHERE email = ?",
      [datos.email]
    );
    const usuario = filas[0];

    // Mismo mensaje si el correo no existe o la clave está mal
    const ok = usuario && (await bcrypt.compare(datos.password, usuario.password));
    if (!ok) {
      return res.status(401).json({ error: "Correo o contraseña incorrectos." });
    }

    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({ token });
  })
);

export default router;
