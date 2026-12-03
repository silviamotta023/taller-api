const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Devuelve { errores, datos }. errores es un objeto { campo: mensaje }.
export function validarRegistro(body) {
  const errores = {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (email === "") errores.email = "El correo es obligatorio.";
  else if (!EMAIL.test(email)) errores.email = "Escribe un correo válido. Ejemplo: admin@tallerks.com";
  else if (email.length > 100) errores.email = "El correo no puede superar 100 caracteres.";

  if (password === "") errores.password = "La contraseña es obligatoria.";
  else if (password.length < 6) errores.password = "La contraseña debe tener al menos 6 caracteres.";
  else if (password.length > 72) errores.password = "La contraseña no puede superar 72 caracteres.";

  return { errores, datos: { email, password } };
}

export function validarLogin(body) {
  const errores = {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (email === "") errores.email = "Ingresa tu correo electrónico.";
  if (password === "") errores.password = "Ingresa tu contraseña.";

  return { errores, datos: { email, password } };
}
