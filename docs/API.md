# Servicios web de la API

API REST del Sistema Ciudadano de Reporte de Microbasureros Urbanos, versión 1.2.0.

- URL base local: `http://localhost:3000/api/v1`
- Documentación interactiva (Swagger UI): `http://localhost:3000/api/docs`
- Especificación OpenAPI 3: [`backend/docs/openapi.yaml`](../backend/docs/openapi.yaml)
- Colección de Postman: [`backend/docs/postman`](../backend/docs/postman)

## Formato de las respuestas

Todas las respuestas son JSON con la misma forma.

```json
{ "exito": true, "mensaje": "Autenticación satisfactoria.", "datos": { } }
```

```json
{
  "exito": false,
  "mensaje": "Revisa los datos marcados.",
  "campo": "correo",
  "errores": { "correo": "Revisa el correo. Ejemplo: nombre@dominio.com" }
}
```

| Código | Cuándo |
|---|---|
| 200 | Consulta o cambio correcto |
| 201 | Registro creado |
| 401 | Falta el token, expiró o la autenticación falló |
| 403 | El rol no tiene permiso |
| 404 | El recurso no existe |
| 409 | Conflicto con una regla de negocio (duplicado, transición no permitida, en uso) |
| 413 | La foto pesa más de 5 MB |
| 422 | Datos inválidos: trae un mensaje por campo |
| 429 | Demasiados intentos de inicio de sesión |
| 500 | Error interno (el detalle queda solo en el servidor) |

## Autenticación

Las rutas protegidas exigen el encabezado `Authorization: Bearer <token>`. El token se obtiene en
`POST /auth/login`, dura 8 horas y lleva el rol del usuario.

| Rol | Correo | Contraseña |
|---|---|---|
| Ciudadano | laura.martinez@example.com | Ciudadano123 |
| Operario | jorge.salazar@aseo.example.com | Operario123 |
| Administrador | admin@microbasureros.example.com | Admin12345 |

## Endpoints

| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/salud` | Público | Comprueba que la API funciona |
| POST | `/auth/registro` | Público | Registra un ciudadano y devuelve su sesión |
| POST | `/auth/login` | Público | Inicia sesión: «Autenticación satisfactoria» o «Error en la autenticación» |
| GET | `/auth/perfil` | Con sesión | Datos del token vigente |
| GET | `/reportes` | Con sesión | Lista reportes. Filtros: `estadoId`, `zonaId`, `categoriaId`, `buscar` |
| GET | `/reportes/:id` | Con sesión | Reporte con su historial |
| POST | `/reportes` | Ciudadano | Crea un reporte con foto, ubicación, zona, tipo y descripción |
| PATCH | `/reportes/:id/estado` | Operario, administrador | Cambia el estado según las transiciones del rol |
| GET | `/historial` | Con sesión | Cambios de estado (el ciudadano ve solo los suyos) |
| GET | `/acciones` | Con sesión | Acciones de limpieza. Filtro: `reporteId` |
| POST | `/acciones` | Operario | Registra una acción con resultado y descripción |
| GET | `/zonas` | Con sesión | Zonas (el ciudadano ve solo las activas) |
| GET | `/zonas/:id` | Con sesión | Una zona |
| POST | `/zonas` | Administrador | Crea una zona |
| PUT | `/zonas/:id` | Administrador | Edita una zona |
| PATCH | `/zonas/:id/activo` | Administrador | Activa o desactiva una zona |
| DELETE | `/zonas/:id` | Administrador | Elimina una zona sin reportes |
| GET | `/categorias` | Con sesión | Tipos de residuo |
| GET | `/categorias/:id` | Con sesión | Un tipo de residuo |
| POST | `/categorias` | Administrador | Crea una categoría |
| PUT | `/categorias/:id` | Administrador | Edita una categoría |
| PATCH | `/categorias/:id/activo` | Administrador | Activa o desactiva una categoría |
| DELETE | `/categorias/:id` | Administrador | Elimina una categoría sin reportes |
| GET | `/municipios` | Con sesión | Municipios y departamento |
| GET | `/estados` | Con sesión | Estados de un reporte |
| GET | `/estadisticas` | Administrador | Totales por estado, zona y categoría |

## Caso: registro e inicio de sesión

El servicio recibe un usuario (correo) y una contraseña.

```http
POST /api/v1/auth/login
Content-Type: application/json

{ "correo": "laura.martinez@example.com", "contrasena": "Ciudadano123" }
```

Autenticación correcta (200):

```json
{
  "exito": true,
  "mensaje": "Autenticación satisfactoria.",
  "datos": {
    "usuario": { "id": "ciudadano-1", "nombre": "Laura Martínez", "rol": "ciudadano", "ciudadanoId": 1 },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

Autenticación incorrecta (401):

```json
{ "exito": false, "mensaje": "Error en la autenticación: el correo o la contraseña no coinciden." }
```

El mensaje es el mismo si el correo no existe o si la contraseña es errada, para no revelar qué
cuentas están registradas. La contraseña se guarda cifrada con bcrypt y nunca se devuelve.

## Reglas de negocio

- El ciudadano solo consulta sus propios reportes, acciones e historial.
- Un reporte nuevo queda Pendiente y su primer cambio se guarda en el historial.
- Operario: Pendiente → En proceso → Resuelto. Administrador: además rechaza y reabre.
- Un reporte pasa a Resuelto solo si tiene una acción de limpieza total o parcial.
- Un operario no registra acciones en un reporte que atiende otro operario ni en uno cerrado.
- Las zonas y categorías con reportes no se eliminan: se desactivan.
- No se repite una zona en el mismo barrio y municipio, ni el nombre de una categoría.

## Pruebas

```bash
cd backend
npm test                 # 31 pruebas con node:test y supertest (usa la base microbasureros_pruebas)
npx newman run docs/postman/Microbasureros.postman_collection.json \
  -e docs/postman/Microbasureros-local.postman_environment.json
```
