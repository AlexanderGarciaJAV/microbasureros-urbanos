# Limpieza Urbana: Microbasureros Urbanos

Aplicación web para que los ciudadanos reporten puntos de acumulación irregular de residuos (microbasureros), los operarios de aseo registren la limpieza y los administradores consulten estadísticas. Proyecto formativo del Tecnólogo en Análisis y Desarrollo de Software (SENA).

![React](https://img.shields.io/badge/React-18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-6-CA4245?style=for-the-badge&logo=reactrouter&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?style=for-the-badge&logo=mysql&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-8-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)
![Prettier](https://img.shields.io/badge/Prettier-3-F7B93E?style=for-the-badge&logo=prettier&logoColor=black)

## Descripción

El sistema cubre el ciclo completo de un reporte ciudadano: el ciudadano lo registra con fotografía y ubicación, el operario atiende la tarea y deja constancia de la acción de limpieza, y el administrador gestiona las zonas y categorías y revisa las estadísticas.

Estado actual, tal como lo documenta el proyecto:

| Parte | Estado |
|---|---|
| Base de datos MySQL (11 tablas, trigger y datos de prueba) | Terminada |
| Frontend en React (RF-01 a RF-05, con datos en memoria) | Terminado, aún sin conectar a la API |
| Backend en Node.js (configuración, CORS, manejo de errores, ruta de salud) | En construcción |

## Funcionalidades principales

| Código | Requerimiento | Rol |
|---|---|---|
| RF-01 | Registro e inicio de sesión | Todos |
| RF-02 | Registro de reportes con fotografía y ubicación | Ciudadano |
| RF-03 | Registro de acciones de limpieza y cambio de estado | Operario |
| RF-04 | Gestión de zonas y categorías | Administrador |
| RF-05 | Estadísticas por zona y categoría | Administrador |

- Rutas protegidas por rol y menú según el perfil del usuario.
- Validaciones y reglas de negocio separadas de las vistas, con pruebas automáticas.
- Acción de limpieza con resultado obligatorio, historial y transiciones de estado por rol.
- Exportación a CSV, paginación, filtros y gráficos propios en el frontend.
- Biblioteca de componentes reutilizables documentada.

## Tecnologías

- Frontend: React 18, Vite 5 y React Router 6.
- Backend: Node.js, Express 4, mysql2, dotenv y cors.
- Base de datos: MySQL 8 (InnoDB, utf8mb4), con migraciones SQL.
- Calidad: ESLint 8, Prettier 3 y pruebas con `node --test`.
- Flujo de trabajo: ramas por tipo de tarea, Conventional Commits y plantilla de pull request.

## Estructura del proyecto

```text
microbasureros-urbanos/
├── .github/                  plantilla de pull request
├── backend/
│   ├── src/config/           variables de entorno y conexión a MySQL
│   ├── src/database/         migraciones SQL
│   ├── src/shared/           errores y middlewares comunes
│   ├── src/app.js            configura Express
│   ├── src/server.js         abre el puerto
│   └── uploads/              fotografías (no se versionan)
├── frontend/
│   ├── src/api/              servicios en memoria y datos de prueba
│   ├── src/components/       ui (reutilizables) y layout
│   ├── src/context/          sesión, datos y avisos
│   ├── src/features/         un módulo por carpeta: pages, components y hooks
│   ├── src/hooks/            formularios, paginación y catálogos
│   ├── src/routes/           rutas, permisos y menú
│   ├── src/styles/           variables de diseño y estilos
│   ├── src/utils/            validadores y formatos
│   └── tests/                pruebas automáticas
├── docs/                     guía de componentes y principios SOLID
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

2. Crear la base de datos y aplicar las migraciones en orden. El primer script borra y vuelve a crear la base `microbasureros`, por lo que solo se usa en una instalación nueva:

   ```bash
   cd backend/src/database/migrations
   mysql -u root -p < 202610101030_crear_base_datos.sql
   mysql -u root -p microbasureros < 202611241030_agregar_contrasena_operario.sql
   mysql -u root -p microbasureros < 202611241040_agregar_activo_zona_categoria.sql
   cd ../../../..
   ```

3. Configurar y ejecutar el backend (variables en `backend/.env.example`: `PORT`, `FRONTEND_URL`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`):

   ```bash
   cd backend
   npm install
   cp .env.example .env
   npm run dev
   ```

   La API queda en http://localhost:3000 y se comprueba en http://localhost:3000/api/v1/salud.

4. Ejecutar el frontend en otra terminal:

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   La aplicación queda en http://localhost:5173.

### Cuentas de demostración

Son datos ficticios y solo funcionan en el frontend mientras no se conecta a la API.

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
| `npm test` | frontend | Ejecuta las pruebas de validadores y servicios |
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

Endpoint disponible hoy en el backend: `GET /api/v1/salud`.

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
- Pendiente a propósito: conectar el frontend con la API real, ya que el backend sigue en construcción.

## Documentación y créditos

- [Lista de chequeo](LISTA_DE_CHEQUEO.md) y [Componentes y principios SOLID](docs/COMPONENTES.md).
- Evidencias SENA: GA7-220501096-AA1-EV01 (plan técnico), AA1-EV02 (control de versiones) y AA4-EV01 (componentes del frontend).
- Proyecto formativo del Tecnólogo en Análisis y Desarrollo de Software, SENA, ficha 3336057.

## Autor

**Javier Alexander García Mariño**, desarrollador full-stack.

- Portafolio: https://alexandergarciajav.github.io/CVJavierGarcia/
- LinkedIn: https://www.linkedin.com/in/javieralexandergarcia
- GitHub: https://github.com/AlexanderGarciaJAV
- Correo: javiergarcia200418@gmail.com
