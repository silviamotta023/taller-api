import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.routes.js";
import repuestosRouter from "./routes/repuestos.routes.js";

if (!process.env.JWT_SECRET) {
  console.error("Falta JWT_SECRET en el archivo .env");
  process.exit(1);
}

const app = express();

app.set("json spaces", 2);

// CORS: la página corre en otro puerto, así que la API debe autorizarla.
// FRONT_URL puede traer varias direcciones separadas por coma.
const origenes = (process.env.FRONT_URL || "").split(",").map((o) => o.trim()).filter(Boolean);
app.use(cors({ origin: origenes.length > 0 ? origenes : true }));
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({ mensaje: "API del Taller de Repuestos KS" });
});

app.use(authRouter);
app.use("/repuestos", repuestosRouter);

// ---------- Rutas y errores ----------

app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "JSON inválido", errores: { _general: "El cuerpo de la petición no es un JSON válido." } });
  }
  if (err.code === "ECONNREFUSED") {
    return res.status(503).json({ error: "No se pudo conectar a MySQL. Verifica que el servidor esté encendido." });
  }
  if (err.code === "ER_ACCESS_DENIED_ERROR") {
    return res.status(500).json({ error: "Usuario o contraseña de MySQL incorrectos. Revisa el archivo .env" });
  }
  console.error(err);
  res.status(500).json({ error: "Error interno del servidor" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
});
