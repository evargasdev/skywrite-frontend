# Skywrite frontend

Interfaz móvil para jugadores, construida con Next.js, Flowbite React y validaciones Yup.

## Desarrollo local

1. Inicia el backend en `http://localhost:4000` y confirma que responde en `/api`.
2. Copia `.env.example` a `.env.local` y define `SESSION_SECRET` con una cadena aleatoria de al menos 32 caracteres.
3. Ejecuta `npm run dev` y abre `http://localhost:3000`.
4. Inicia sesión con una cuenta del backend. El registro público crea cuentas `PLAYER`.

Variables:

- `API_BASE_URL`: origen y prefijo API de NestJS; por defecto `http://localhost:4000/api`.
- `SESSION_SECRET`: secreto para cifrar la cookie de sesión. Es obligatorio en producción y debe ser único por entorno.

## Interfaz

- La lógica de estado, validación y acceso a datos se mantiene en hooks agrupados por sección en `src/hooks/auth`, `src/hooks/player`, `src/hooks/staff` y `src/hooks/shared`; los componentes se enfocan en presentar las vistas.
- La sesión permite iniciar sesión o crear una cuenta. Los formularios de interfaz y el endpoint BFF de registro validan con Yup.
- La navegación de jugador presenta Perfil, Tabla de Puntos, Preventas, Crédito y Tickets.
- Perfil combina datos de cuenta, QR, sellos, actividad reciente e insignias.
- La tabla consume juegos, temporadas y rankings desde la API; los filtros usan selectores.
- Preventas muestra importes pagados y pendientes.
- Crédito muestra el saldo actual y el historial paginado de movimientos.
- Los listados extensos usan paginación del servidor; Tickets permite filtrar por estado para jugador y staff.
- Tickets muestra las solicitudes actuales y permite crear una solicitud desde un modal.
- Los contenidos de datos muestran skeletons durante la carga.
- Una cuenta `STAFF` puede gestionar jugadores, sus sellos, insignias y crédito,
  además de juegos, puntos, preventas y tickets.
- La interfaz usa Tailwind CSS y una dirección visual editorial técnica, con retícula sutil, bordes definidos y adaptación mobile-first.

La sesión se cifra en una cookie `HttpOnly`, `SameSite=Lax`; el navegador no recibe ni persiste los tokens. Las solicitudes autenticadas pasan por el BFF same-origin y NestJS conserva la autoridad de permisos.
