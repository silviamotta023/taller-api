import jwt from "jsonwebtoken";

// Exige un token válido en el encabezado Authorization: Bearer <token>
// Responde 401 si falta, es inválido o está vencido.
export function verificarToken(req, res, next) {
  const header = req.headers.authorization || "";
  const [tipo, token] = header.split(" ");

  if (tipo !== "Bearer" || !token) {
    return res.status(401).json({ error: "Token requerido" });
  }

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET); // { id, email, rol, iat, exp }
    next();
  } catch {
    return res.status(401).json({ error: "Token inválido o vencido" });
  }
}
