# GreenLandWeb – Gestión de Contenedores

Aplicación web frontend desarrollada como **prueba técnica empresarial** para el cargo de Analista Senior de Tecnología (Nómina).

El sistema permite administrar contenedores (listar, buscar, ordenar, paginar, crear, editar y eliminar) consumiendo una API REST real desarrollada en ASP.NET Core. Incluye un dashboard con indicadores calculados a partir de los datos almacenados en SQL Server.

> **Importante:** este repositorio contiene únicamente el frontend (Angular). El backend es un proyecto independiente que debe estar ejecutándose para que la aplicación funcione.

- **Repositorio frontend:** https://github.com/Wilmilcard/GreenLandWeb.git
- **Repositorio backend:** https://github.com/Wilmilcard/GreenLandApi.git

---

## Funcionalidades

### Dashboard
- Total de contenedores registrados.
- Total de navieras representadas (IDs de naviera distintos en los registros).
- Fecha de fabricación más reciente.
- Listado de contenedores de fabricación reciente.
- Acceso rápido al módulo de contenedores.

Todos los indicadores se calculan con la información real obtenida desde la API; no existen datos simulados.

### Gestión de contenedores
- Listado en tabla con columnas: ID, prefijo, número, dígito de control, ID naviera, fecha de fabricación, tara y acciones.
- Búsqueda por prefijo o número.
- Ordenamiento por columnas.
- Paginación configurable (5, 10, 25 y 50 registros).
- Creación y edición mediante ventana modal con formulario reactivo.
- Eliminación con confirmación previa.
- Recarga automática de los registros después de cada operación.
- Mensajes de éxito y error.
- Estados de carga y estado de error con opción de reintentar.
- Validaciones de formulario:
  - Prefijo: máximo 5 caracteres.
  - Número: máximo 15 caracteres.
  - Dígito de control: máximo 1 carácter.
  - ID Naviera: valor numérico entero.
  - Fecha de fabricación: fecha.
  - Tara: valor decimal no negativo.

### Manejo de errores
Un interceptor HTTP centraliza el tratamiento de errores y muestra notificaciones claras al usuario para:
- `400` – datos de entrada inválidos / errores de validación.
- `404` – registro no encontrado.
- `500` – error interno del servidor.
- Fallos de conexión con el backend.

---

## Tecnologías

### Frontend
| Tecnología | Versión / uso |
|---|---|
| Angular | 22 (componentes standalone) |
| TypeScript | ~6.0 |
| SCSS | Estilos globales y por componente |
| Angular Material | 22 |
| Angular CDK | 22 |
| Angular Reactive Forms | Formularios y validaciones |
| HttpClient | Consumo de la API REST |
| Angular Router | Navegación y carga diferida |
| RxJS | Programación reactiva |
| Vitest | Pruebas unitarias |
| Angular CLI | 22 |

### Backend (repositorio independiente)
| Tecnología | Versión / uso |
|---|---|
| C# / .NET | 8 |
| ASP.NET Core Web API | Endpoints REST |
| Entity Framework Core | Acceso a datos |
| SQL Server | Base de datos |
| Arquitectura Onion | 4 capas (`GreenLandApi`, `GreenLandApi.Application`, `GreenLandApi.Domain`, `GreenLandApi.Infrastructure`) |

---

## Arquitectura del frontend

```text
src/
├── app/
│   ├── core/
│   │   ├── interceptors/     # Interceptor global de errores HTTP
│   │   ├── models/           # Modelos compartidos (diálogo de confirmación)
│   │   └── services/         # NotificationService (snackbars)
│   ├── features/
│   │   ├── dashboard/        # Dashboard con indicadores reales
│   │   └── contenedores/
│   │       ├── components/   # Diálogo de formulario de contenedor
│   │       ├── models/       # Interfaces Contenedor / ContenedorRequest
│   │       ├── pages/        # Pantalla de listado y gestión
│   │       └── services/     # ContenedorService (único punto de llamadas HTTP)
│   ├── layout/
│   │   ├── header/           # Encabezado con título y fecha
│   │   ├── sidebar/          # Menú lateral oscuro GreenLand
│   │   └── layout.ts         # Contenedor de la aplicación
│   └── shared/
│       ├── components/       # Diálogo de confirmación reutilizable
│       └── pipes/            # Pipe safeValue
├── environments/             # Configuración de la URL de la API
└── styles.scss               # Tema Angular Material y estilos globales
```

Todas las llamadas HTTP se realizan exclusivamente a través de `ContenedorService`; los componentes no consumen `HttpClient` directamente.

---

## Requisitos previos

- [Git](https://git-scm.com/)
- **Node.js** `^22.22.3`, `^24.15.0` o `>=26` (probado con Node.js 24.22.1)
- **npm** 11 o superior (incluido con Node.js)
- **.NET 8 SDK** (para ejecutar el backend)
- **SQL Server Express** o SQL Server con la base de datos `PruebaTecnica`
- Navegador moderno (Chrome, Edge, Firefox)
- Angular CLI global (opcional; los scripts de npm ya incluyen Angular CLI)

---

## Clonar los repositorios

Se recomienda clonar ambos proyectos en la misma carpeta:

```bash
git clone https://github.com/Wilmilcard/GreenLandApi.git
git clone https://github.com/Wilmilcard/GreenLandWeb.git
```

Resultado esperado:

```text
...
├── GreenLandApi/
└── GreenLandWeb/
```

---

## 1. Preparar y ejecutar el backend

1. Entra al repositorio del backend:

   ```bash
   cd GreenLandApi
   ```

2. Restaura las dependencias:

   ```bash
   dotnet restore
   ```

3. Confía en el certificado local de desarrollo HTTPS (solo la primera vez en el equipo):

   ```bash
   dotnet dev-certs https --trust
   ```

   En Windows también puede ejecutarse `dotnet dev-certs https --trust` desde PowerShell.

4. Verifica la cadena de conexión en `GreenLandApi/GreenLandApi/appsettings.json`. Por defecto apunta a:

   ```json
   "DefaultConnection": "Server=localhost\\SQLEXPRESS;Database=PruebaTecnica;Trusted_Connection=True;Encrypt=True;TrustServerCertificate=True;"
   ```

   Ajusta el servidor o las credenciales según tu entorno. La base de datos `PruebaTecnica` debe existir con el esquema de la entidad `Contenedor`.

5. Ejecuta la API con el perfil HTTPS:

   ```bash
   dotnet run --project GreenLandApi/GreenLandApi.csproj --launch-profile https
   ```

   La API quedará disponible en:

   ```text
   https://localhost:7233/api
   ```

6. Comprobación rápida (con el backend en ejecución):

   ```text
   https://localhost:7233/api/Contenedores
   ```

En ambiente de desarrollo también está disponible Swagger, normalmente en `https://localhost:7233/swagger`.

> Si tu equipo tiene un proxy configurado para Git, ten presente que la descarga del repositorio puede requerir acceso directo a GitHub.

---

## 2. Instalar y ejecutar el frontend

En otra terminal:

```bash
cd GreenLandWeb
npm install
npm start
```

Abre el navegador en:

```text
http://localhost:4200/
```

La aplicación redirige automáticamente al dashboard.

> **Orden recomendado:** primero inicia el backend en `https://localhost:7233` y luego el frontend. Si el backend no está activo, el dashboard y el listado mostrarán un error de conexión con opción de reintentar.

### ¿Cómo consume la API en desarrollo?

El backend no tiene una política CORS configurada, por lo que el frontend utiliza el proxy del servidor de desarrollo de Angular:

- `src/environments/environment.development.ts` define `apiUrl: '/api'`.
- `proxy.conf.json` redirige las peticiones `/api` hacia `https://localhost:7233` con `secure: false` para aceptar el certificado local.
- De esta forma el navegador realiza peticiones al mismo origen (`http://localhost:4200/api/...`) y no se requiere modificar el backend.

Si cambias el puerto del backend, actualiza `target` en `proxy.conf.json`.

---

## Scripts disponibles

| Comando | Descripción |
|---|---|
| `npm start` | Inicia el servidor de desarrollo en `http://localhost:4200/` |
| `npm run build` | Genera el build de producción en `dist/GreenLandWeb` |
| `npm run watch` | Compila en modo desarrollo y observa cambios |
| `npm test` | Ejecuta pruebas unitarias en modo interactivo |
| `npx ng test --watch=false` | Ejecuta las pruebas unitarias una única vez |

---

## Configuración de la API

| Archivo | Uso | Valor |
|---|---|---|
| `src/environments/environment.development.ts` | Desarrollo (`ng serve`) | `apiUrl: '/api'` (a través del proxy) |
| `src/environments/environment.ts` | Producción (`ng build`) | `apiUrl: 'https://localhost:7233/api'` |
| `proxy.conf.json` | Proxy solo para desarrollo | `/api` → `https://localhost:7233` |

`angular.json` reemplaza `environment.ts` por `environment.development.ts` al ejecutar `ng serve`.

Para desplegar en otro entorno, ajusta la URL en `src/environments/environment.ts` y asegúrate de que el backend permita peticiones desde el dominio del frontend (CORS) o publica ambos bajo el mismo dominio mediante un proxy inverso.

---

## Endpoints consumidos

Endpoints expuestos por el backend (`https://localhost:7233/api/Contenedores`):

| Método | Endpoint | Descripción | Respuesta |
|---|---|---|---|
| `GET` | `/api/Contenedores` | Consulta todos los contenedores | `200 OK` con arreglo de contenedores |
| `GET` | `/api/Contenedores/{id}` | Consulta un contenedor por ID | `200 OK` / `404 Not Found` |
| `POST` | `/api/Contenedores` | Crea un contenedor | `201 Created` |
| `PUT` | `/api/Contenedores/{id}` | Actualiza un contenedor | `204 No Content` / `404 Not Found` |
| `DELETE` | `/api/Contenedores/{id}` | Elimina un contenedor | `204 No Content` / `404 Not Found` |

### Modelo de datos

| Campo | Tipo | Restricción |
|---|---|---|
| `id` | entero | Generado por el backend |
| `prefijo` | texto | Máximo 5 caracteres |
| `numero` | texto | Máximo 15 caracteres |
| `digitoControl` | texto | Máximo 1 carácter |
| `idNaviera` | entero | Numérico |
| `fechaFabricacion` | fecha | Fecha válida (ISO) |
| `tara` | decimal | Valor decimal no negativo |

Ejemplo de respuesta:

```json
{
  "id": 1,
  "prefijo": "MMDU",
  "numero": "154321",
  "digitoControl": "6",
  "idNaviera": 1,
  "fechaFabricacion": "2019-02-03T00:00:00",
  "tara": 5400.26
}
```

---

## Flujo de prueba sugerido

1. Iniciar el backend en `https://localhost:7233`.
2. Ejecutar `npm install` y `npm start` en el frontend.
3. Abrir `http://localhost:4200/` y validar los indicadores del dashboard.
4. Ir a **Contenedores** desde el menú lateral o desde el acceso rápido del dashboard.
5. Buscar por prefijo o número, ordenar columnas y cambiar la paginación.
6. Crear un contenedor con el botón **Nuevo contenedor**.
7. Intentar guardar con valores que excedan las longitudes permitidas para ver los mensajes de validación.
8. Editar un registro existente y verificar los cambios en la tabla.
9. Eliminar un registro y confirmar la acción; verificar el mensaje de éxito.
10. Con el backend detenido, recargar el dashboard o el listado para validar el mensaje de error de conexión y el botón de reintentar.

---

## Solución de problemas

| Problema | Causa probable | Solución |
|---|---|---|
| `No se pudo conectar con el servidor` | El backend no está ejecutándose | Inicia la API y verifica `https://localhost:7233/api/Contenedores` |
| Error de certificado HTTPS | Certificado de desarrollo no confiado | Ejecuta `dotnet dev-certs https --trust` |
| `ERR_CONNECTION_REFUSED` en el listado | Puerto 7233 incorrecto o backend detenido | Revisa `proxy.conf.json` y el perfil de ejecución del backend |
| Error `500` al consultar | Base de datos no disponible | Verifica que SQL Server esté activo, que exista `PruebaTecnica` y la cadena de conexión |
| Error al instalar con `npm install` | Versión de Node incompatible | Usa Node.js `^22.22.3`, `^24.15.0` o superior |
| Puerto 4200 ocupado | Otro proceso está usando el puerto | Ejecuta `npx ng serve --port 4300` |
| Las peticiones fallan solo en producción | Backend sin CORS desde otro dominio | Configura CORS en el backend o usa proxy inverso |

---

## Notas

- No se modificó el backend ni los contratos de sus endpoints.
- El proyecto no utiliza datos simulados: todas las vistas trabajan contra la API real.
- El código está organizado por funcionalidades, con separación de responsabilidades y componentes standalone de Angular.
