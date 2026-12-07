# Limpieza Urbana: Microbasureros Urbanos

Aplicación web para que los ciudadanos reporten puntos de acumulación irregular de residuos (microbasureros), los operarios de aseo registren la limpieza y los administradores consulten estadísticas. Proyecto formativo del Tecnólogo en Análisis y Desarrollo de Software (SENA).

![React](https://img.shields.io/badge/React-18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-6-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-Auth-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)
![Swagger](https://img.shields.io/badge/OpenAPI-3-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)
![ESLint](https://img.shields.io/badge/ESLint-8-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)
![Prettier](https://img.shields.io/badge/Prettier-3-F7B93E?style=for-the-badge&logo=prettier&logoColor=black)

## Descripción

El sistema cubre el ciclo completo de un reporte ciudadano: el ciudadano lo registra con fotografía y ubicación, el operario atiende la tarea y deja constancia de la acción de limpieza, y el administrador gestiona las zonas y categorías y revisa las estadísticas.

Estado actual, tal como lo documenta el proyecto:

| Parte | Estado |
|---|---|
| Base de datos MySQL (11 tablas, trigger y datos de prueba) | Terminada |
| API REST en Node.js (26 endpoints de RF-01 a RF-05, JWT y roles) | Terminada |
| Frontend en React conectado a la API (o con datos en memoria) | Terminado |
| Documentación de la API (OpenAPI, Swagger UI y Postman) | Terminada |

## Funcionalidades principales

| Código | Requerimiento | Rol |
|---|---|---|
| RF-01 | Registro e inicio de sesión | Todos |
| RF-02 | Registro de reportes con fotografía y ubicación | Ciudadano |
| RF-03 | Registro de acciones de limpieza y cambio de estado | Operario |
| RF-04 | Gestión de zonas y categorías | Administrador |
| RF-05 | Estadísticas por zona y categoría | Administrador |

- Servicio web de registro e inicio de sesión: responde «Autenticación satisfactoria» o un error de autenticación, con contraseñas cifradas (bcrypt) y token JWT.
- Rutas protegidas por rol y menú según el perfil del usuario.
- Validaciones y reglas de negocio separadas de las vistas, con pruebas automáticas.
- Acción de limpieza con resultado obligatorio, historial y transiciones de estado por rol.
- Exportación a CSV, paginación, filtros y gráficos propios en el frontend.
- Biblioteca de componentes reutilizables documentada.

## Tecnologías

- Frontend: React 18, Vite 5 y React Router 6.
- Backend: Node.js, Express 4, mysql2, bcryptjs, JSON Web Token, dotenv y cors.
- Documentación de la API: OpenAPI 3 con Swagger UI y colección de Postman (Newman).
- Base de datos: MySQL 8 (InnoDB, utf8mb4), con migraciones SQL.
- Calidad: ESLint 8, Prettier 3 y pruebas con `node --test` y supertest.
- Flujo de trabajo: ramas por tipo de tarea, Conventional Commits y plantilla de pull request.

## Estructura del proyecto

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
│   ├── src/app.js            configura Express y Swagger
│   ├── src/server.js         abre el puerto
│   ├── tests/                pruebas de la API con node:test y supertest
│   └── uploads/              fotografías (no se versionan)
├── frontend/
│   ├── src/api/              cliente de la API y servicios en memoria
│   ├── src/components/       ui (reutilizables) y layout
│   ├── src/context/          sesión, datos y avisos
│   ├── src/features/         un módulo por carpeta: pages, components y hooks
│   ├── src/hooks/            formularios, paginación y catálogos
│   ├── src/routes/           rutas, permisos y menú
│   ├── src/styles/           variables de diseño y estilos
│   ├── src/utils/            validadores y formatos
│   └── tests/                pruebas automáticas
├── docs/                     API, guía de componentes y principios SOLID
├── CHANGELOG.md
└── LISTA_DE_CHEQUEO.md
```

## Cómo ejecutarlo

Requisitos: Node.js 18 o superior con npm, MySQL 8 y Git.

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/AlexanderGarciaJAV/microbasureros-urbanos.git
   cd microbasureros-urbanos
   ```

2. Configurar el backend. En `backend/.env` se escriben los datos de MySQL y la clave `JWT_SECRET` (ver `backend/.env.example`):

   ```bash
   cd backend
   npm install
   cp .env.example .env
   ```

3. Crear la base de datos con las migraciones y abrir la API. `npm run db:migrar` borra y vuelve a crear la base `microbasureros` con los datos de prueba, por lo que solo se usa en una instalación nueva:

   ```bash
   npm run db:migrar
   npm run dev
   ```

   La API queda en http://localhost:3000/api/v1 y su documentación interactiva en http://localhost:3000/api/docs. El detalle de cada servicio está en [docs/API.md](docs/API.md).

4. Ejecutar el frontend en otra terminal:

   ```bash
   cd frontend
   npm install
   cp .env.example .env.local
   npm run dev
   ```

   Con `VITE_API_URL` el frontend usa la API; si se deja vacía, usa los datos en memoria.

   La aplicación queda en http://localhost:5173.

### Cuentas de demostración

Son datos ficticios. En la base de datos las contraseñas se guardan cifradas con bcrypt.

| Rol | Correo | Contraseña |
|---|---|---|
| Ciudadano | laura.martinez@example.com | Ciudadano123 |
| Operario | jorge.salazar@aseo.example.com | Operario123 |
| Administrador | admin@microbasureros.example.com | Admin12345 |

### Comandos

| Comando | Carpeta | Qué hace |
|---|---|---|
| `npm run dev` | frontend y backend | Inicia el servidor de desarrollo |
| `npm run build` | frontend | Genera la versión de producción en `dist/` |
| `npm test` | frontend y backend | Ejecuta las pruebas automáticas |
| `npm run db:migrar` | backend | Crea la base de datos con los datos de prueba |
| `npm run test:postman` | backend | Ejecuta la colección de Postman con Newman (API encendida y base recién migrada) |
| `npm run lint` | frontend y backend | Revisa el código con ESLint |
| `npm run format` | frontend y backend | Aplica el formato de Prettier |

## Módulos y pantallas

| Módulo | Ruta | Rol | Se relaciona con |
|---|---|---|---|
| Acceso | `/` | Todos | Define el menú y los permisos |
| Reportar y Mis reportes | `/reportar`, `/mis-reportes` | Ciudadano | Usa zonas y categorías activas |
| Tareas | `/tareas` | Operario y administrador | Atiende los reportes y alimenta el seguimiento |
| Zonas y categorías | `/gestion` | Administrador | Cambia las opciones del formulario de reporte |
| Estadísticas | `/estadisticas` | Administrador | Calcula los totales de los demás módulos |

La API tiene 26 endpoints bajo `/api/v1` (autenticación, reportes, historial, acciones, zonas, categorías, municipios, estados y estadísticas). La lista completa está en [docs/API.md](docs/API.md) y en Swagger UI (`/api/docs`).

## Control de versiones

| Rama | Uso |
|---|---|
| `main` | Versión estable; cada entrega lleva una etiqueta |
| `develop` | Integración de las tareas terminadas |
| `feature/MBU-NN-descripcion` | Funcionalidad del backlog |
| `fix/`, `docs/`, `hotfix/`, `release/` | Correcciones, documentación, urgencias y preparación de versiones |

Los commits siguen Conventional Commits con el identificador de la tarea, por ejemplo `feat(backend): agregar middleware central de errores [MBU-07]`.

## Lo que aprendí

- Organizar un frontend por módulos (`features`) y sacar validaciones y reglas de negocio de los componentes para poder probarlas sin interfaz.
- Diseñar un modelo relacional en MySQL con migraciones versionadas, trigger e historial de estados.
- Aplicar un flujo de ramas y Conventional Commits, con versiones etiquetadas y registro en `CHANGELOG.md`.
- Construir componentes accesibles y reutilizables (foco, mensajes y contraste revisados en la lista de chequeo).
- Construir una API REST por capas (rutas, controlador, servicio y repositorio) con JWT, roles, validación y errores uniformes, y documentarla con OpenAPI y Postman.

## Documentación y créditos

- [Servicios de la API](docs/API.md), [lista de chequeo](LISTA_DE_CHEQUEO.md) y [Componentes y principios SOLID](docs/COMPONENTES.md).
- Evidencias SENA: GA7-220501096-AA1-EV01 (plan técnico), AA1-EV02 (control de versiones), AA4-EV01 (componentes del frontend) y AA5-EV01 (servicios web y API).
- Proyecto formativo del Tecnólogo en Análisis y Desarrollo de Software, SENA, ficha 3336057.

## Autor

**Javier Alexander García Mariño**, desarrollador full-stack.

- Portafolio: https://alexandergarciajav.github.io/CVJavierGarcia/
- LinkedIn: https://www.linkedin.com/in/javieralexandergarcia
- GitHub: https://github.com/AlexanderGarciaJAV
- Correo: javiergarcia200418@gmail.com
