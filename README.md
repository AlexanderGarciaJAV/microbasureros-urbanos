# Limpieza Urbana · Microbasureros Urbanos

Sistema Ciudadano de Reporte de Microbasureros Urbanos. Es una aplicación web en la que los
ciudadanos reportan puntos de acumulación irregular de residuos con fotografía y ubicación, los
operarios de aseo registran las acciones de limpieza y los administradores gestionan zonas,
categorías y estadísticas.

Proyecto formativo del Tecnólogo en Análisis y Desarrollo de Software, SENA, ficha 3336057.
Autor: Javier Alexander Garcia Mariño.

## Estado del proyecto

| Parte | Estado |
|---|---|
| Base de datos MySQL (11 tablas, trigger y datos de prueba) | Terminada |
| API REST en Node.js (26 endpoints de RF-01 a RF-05, JWT y roles) | Terminada |
| Frontend en React conectado a la API (o con datos en memoria) | Terminado |

## Requerimientos funcionales

| Código | Requerimiento | Rol |
|---|---|---|
| RF-01 | Registro e inicio de sesión | Todos |
| RF-02 | Registro de reportes con fotografía y ubicación | Ciudadano |
| RF-03 | Registro de acciones de limpieza y cambio de estado | Operario |
| RF-04 | Gestión de zonas y categorías | Administrador |
| RF-05 | Estadísticas por zona y categoría | Administrador |

## Tecnologías

- Frontend: React 18, Vite 5 y React Router 6.
- Backend: Node.js, Express 4, mysql2, bcryptjs y JSON Web Token.
- Documentación de la API: OpenAPI 3 con Swagger UI y colección de Postman.
- Base de datos: MySQL 8 (InnoDB, utf8mb4).
- Calidad: ESLint 8 y Prettier 3.

## Requisitos

- Node.js 18 o superior y npm.
- MySQL 8.
- Git 2.23 o superior.

## Instalación

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/AlexanderGarciaJAV/microbasureros-urbanos.git
   cd microbasureros-urbanos
   git switch develop
   ```

2. Instalar y configurar el backend. En el archivo `.env` se escriben los datos de MySQL y la
   clave `JWT_SECRET`:

   ```bash
   cd backend
   npm install
   cp .env.example .env
   ```

3. Crear la base de datos con las migraciones y abrir la API. `npm run db:migrar` borra y vuelve a
   crear la base `microbasureros` con los datos de prueba, por lo que solo se usa en una instalación
   nueva:

   ```bash
   npm run db:migrar
   npm run dev
   ```

   La API queda en http://localhost:3000/api/v1 y su documentación en http://localhost:3000/api/docs.
   El detalle de cada servicio está en [docs/API.md](docs/API.md).

4. Instalar y ejecutar el frontend en otra terminal:

   ```bash
   cd frontend
   npm install
   cp .env.example .env.local
   npm run dev
   ```

   Con `VITE_API_URL` el frontend usa la API. Si se deja vacía, usa los datos en memoria.

   La aplicación queda en http://localhost:5173.

## Cuentas de demostración

Los datos son ficticios. Las contraseñas se guardan cifradas con bcrypt en la base de datos.

| Rol | Correo | Contraseña |
|---|---|---|
| Ciudadano | laura.martinez@example.com | Ciudadano123 |
| Operario | jorge.salazar@aseo.example.com | Operario123 |
| Administrador | admin@microbasureros.example.com | Admin12345 |

## Comandos

| Comando | Carpeta | Qué hace |
|---|---|---|
| `npm run dev` | frontend y backend | Inicia el servidor de desarrollo |
| `npm run build` | frontend | Genera la versión de producción en `dist/` |
| `npm test` | frontend y backend | Ejecuta las pruebas automáticas |
| `npm run db:migrar` | backend | Crea la base de datos con los datos de prueba |
| `npm run test:postman` | backend | Ejecuta la colección de Postman con Newman (API encendida y base recién migrada) |
| `npm run lint` | frontend y backend | Revisa el código con ESLint |
| `npm run format` | frontend y backend | Aplica el formato de Prettier |

## Estructura

```text
microbasureros-urbanos/
├── .github/                  plantilla de pull request
├── backend/
│   ├── docs/                 OpenAPI (openapi.yaml) y colección de Postman
│   ├── src/config/           variables de entorno y conexión a MySQL
│   ├── src/database/         migraciones SQL y migrar.js
│   ├── src/modules/          auth, reportes, acciones, catalogos y estadisticas
│   ├── src/shared/           errores, middlewares, validación y fotos
│   ├── src/rutas.js          monta los módulos bajo /api/v1
│   ├── src/app.js            configura Express
│   ├── src/server.js         abre el puerto
│   ├── tests/                pruebas de la API con node:test y supertest
│   └── uploads/              fotografías (no se versionan)
├── frontend/
│   ├── src/api/              servicios en memoria y datos de prueba
│   ├── src/components/       ui (reutilizables) y layout (encabezado y pie)
│   ├── src/context/          sesión, datos y avisos
│   ├── src/features/         un módulo por carpeta: pages, components y hooks
│   ├── src/hooks/            formularios, paginación y catálogos
│   ├── src/routes/           rutas, permisos y menú
│   ├── src/styles/           variables de diseño y estilos
│   ├── src/utils/            validadores y formatos
│   └── tests/                pruebas automáticas
├── docs/                     componentes y principios SOLID
├── .gitattributes
├── .gitignore
├── .prettierrc
├── CHANGELOG.md
├── LISTA_DE_CHEQUEO.md
└── README.md
```

## Ramas

| Rama | Uso |
|---|---|
| `main` | Versión estable; cada entrega lleva una etiqueta |
| `develop` | Integración de las tareas terminadas |
| `feature/MBU-NN-descripcion` | Funcionalidad del backlog; sale de `develop` |
| `fix/MBU-NN-descripcion` | Corrección no urgente; sale de `develop` |
| `docs/MBU-NN-descripcion` | Documentación; sale de `develop` |
| `release/vX.Y` | Preparación de una versión; sale de `develop` y llega a `main` |
| `hotfix/MBU-NN-descripcion` | Corrección urgente; sale de `main` |

## Mensajes de commit

Se usa Conventional Commits con el identificador de la tarea del tablero:

```text
<tipo>(<alcance>): <descripción en infinitivo> [MBU-NN]
feat(backend): agregar middleware central de errores [MBU-07]
```

## Módulos

| Módulo | Ruta | Rol | Se relaciona con |
|---|---|---|---|
| Acceso | `/` | Todos | Define el menú y los permisos |
| Reportar y Mis reportes | `/reportar`, `/mis-reportes` | Ciudadano | Usa zonas y categorías activas |
| Tareas | `/tareas` | Operario y administrador | Atiende los reportes y alimenta el seguimiento |
| Zonas y categorías | `/gestion` | Administrador | Cambia las opciones del formulario de reporte |
| Estadísticas | `/estadisticas` | Administrador | Calcula los totales de los demás módulos |

## Documentación

- [Lista de chequeo](LISTA_DE_CHEQUEO.md).
- [Componentes y principios SOLID](docs/COMPONENTES.md).
- Plan técnico: evidencia GA7-220501096-AA1-EV01.
- Control de versiones: evidencia GA7-220501096-AA1-EV02.
- Componentes del frontend: evidencia GA7-220501096-AA4-EV01.
