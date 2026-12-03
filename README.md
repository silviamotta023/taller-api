# Taller KS · API (back-end)

API REST con Node.js, Express y MySQL para el inventario de repuestos del Taller KS.

## Puesta en marcha

1. Crea la base de datos y las tablas: ejecuta `taller_ks.sql` en MySQL.
2. Copia `.env.example` a `.env` y pon tus claves (el `.env` no se sube al repositorio).
3. `npm install`
4. `npm run dev` (o `npm start`) → http://localhost:3001

Requiere Node 20.6 o superior (usa `--env-file`).

## Endpoints

| Método | Ruta | Token | Respuestas |
|---|---|---|---|
| POST | `/registro` | no | 201, 400 |
| POST | `/login` | no | 200 (token), 400, 401 |
| GET | `/repuestos` | no | 200 |
| GET | `/repuestos/:id` | no | 200, 404 |
| POST | `/repuestos` | sí | 201, 400, 401 |
| PUT | `/repuestos/:id` | sí | 200, 400, 401, 404 |
| PATCH | `/repuestos/:id` | sí | 200, 400, 401, 404 |
| DELETE | `/repuestos/:id` | sí | 204, 401, 404 |

El token se envía en el encabezado `Authorization: Bearer <token>`.

## Errores por campo

Cuando los datos llegan mal, la API responde 400 con un mensaje por cada campo:

```json
{
  "error": "Datos inválidos",
  "errores": {
    "sku": "El SKU debe tener al menos 3 caracteres.",
    "precio": "Ingresa un valor numérico mayor que 0. Ejemplo: 38000."
  }
}
```

Los errores que no pertenecen a un campo (por ejemplo, un PATCH vacío) vienen en `errores._general`.

## Estructura

```
src/
├── server.js          arranque, CORS, manejo de errores
├── db.js              pool de mysql2
├── utils.js           parsearId, responder400, asyncHandler
├── routes/            auth.routes.js, repuestos.routes.js
├── middlewares/       auth.middleware.js (verifica el JWT)
└── validators/        reglas por campo
postman/               colección para probar los endpoints
taller_ks.sql          tablas usuarios y repuestos
```

## Postman

Importa `postman/taller-ks.postman_collection.json`. Ejecuta primero *Login*: guarda el token solo.
