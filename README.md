# Riolup TCG — Frontend

Single-page application para comprar, vender e intercambiar cartas coleccionables entre coleccionistas.
Final de Plataformas de Desarrollo (comisión ACN4BV) — Cabral, Pérez.

Construida con React + Vite. Todos los datos que muestra vienen de la API de la carpeta `backend/`
(Express + MariaDB): el frontend no guarda datos propios, solo la sesión y las preferencias de la interfaz.

## Cómo correrlo

Requiere Node.js 20 o superior y la API de `backend/` corriendo (ver su README).

```bash
npm install
cp .env.example .env   # dirección de la API
npm run dev            # servidor de desarrollo en http://localhost:5173
npm run build          # genera la carpeta dist/ con HTML, CSS y JS compilados
npm run preview        # sirve el build en http://localhost:4173
npm run lint           # análisis estático con oxlint
```

## Conexión con la API

La dirección de la API se configura en el archivo `.env`:

```env
VITE_API_URL=http://localhost:8888/api
```

- **Sesión:** el login guarda el access token y el refresh token (`localStorage` si se marca
  "Mantener la sesión iniciada", `sessionStorage` si no). El cliente manda el access token como
  `Authorization: Bearer` en cada pedido.
- **Renovación automática:** cuando el access token vence, el cliente pide uno nuevo con el refresh token
  y repite el pedido sin que el usuario lo note. Si varios pedidos vencen a la vez, renueva una sola vez.
- **Fin de la sesión:** si la sesión deja de ser válida (contraseña cambiada, cuenta suspendida o refresh
  token vencido), se cierra y se avisa con un mensaje.
- **Datos al día:** después de cada acción la pantalla vuelve a pedir sus datos. Los contadores del menú,
  las notificaciones y los chats además consultan la API cada pocos segundos, así se ven los mensajes y
  avisos de otros usuarios sin recargar.
- **Carga y errores:** cada pantalla muestra un indicador mientras carga y, si la API falla o está apagada,
  un mensaje con el botón "Reintentar".

## Cómo correr el build (`dist`)

`dist/` contiene la aplicación compilada. Para verla hay que servirla con un servidor local;
**abrir `dist/index.html` con doble clic muestra la página en blanco**, porque los navegadores bloquean
los módulos de JavaScript cargados desde `file://`.

```bash
npm run build        # genera dist/
npm run preview      # la sirve en http://localhost:4173
```

```bash
npx serve -s dist    # la sirve en http://localhost:3000
```

La dirección de la API queda fija en el build con el valor de `VITE_API_URL` al momento de compilar, y la
API tiene que aceptar ese origen (variable `FRONTEND_URL` del backend).

## Usuarios de prueba

| Rol | Email | Contraseña | Para probar |
|---|---|---|---|
| Administrador | admin@riolup.com | admin123 | Dashboard, usuarios, moderación y catálogo |
| Coleccionista | mati@riolup.com | demo123 | Álbum, chats, coincidencias y una reseña pendiente |
| Coleccionista | nico@riolup.com | demo123 | Vende el Charizard que se puede reservar |
| Coleccionista | camila@riolup.com | demo123 | Tiene una carta reservada por Mati |
| Coleccionista | flor@riolup.com | demo123 | Le vendió un Alakazam a Mati |
| Coleccionista | tomi@riolup.com | demo123 | Tiene publicaciones denunciadas |
| Coleccionista suspendida | juli@riolup.com | demo123 | No puede ingresar |

En la pantalla de login hay accesos de un clic para el admin y para Mati. Para volver a los datos
de prueba se corre `npm run db:setup` en `backend/`.

## Roles

- **Coleccionista:** arma su álbum, publica cartas para vender, cambiar o buscar, reserva cartas de otros,
  chatea, califica transacciones y denuncia publicaciones.
- **Administrador:** tiene todo lo del coleccionista y además el panel de administración: métricas,
  gestión de usuarios (alta, edición, roles, suspensión y baja), moderación (verificación de cartas,
  denuncias, alertas de precio y reservas demoradas) y gestión del catálogo.

Las rutas del panel están protegidas en el frontend (`RequireAuth` con rol) y, sobre todo, en la API:
un coleccionista que llama a `/api/admin` recibe `403`.

## Funcionalidades

| Área | Rutas | Qué se puede hacer |
|---|---|---|
| Cuenta | `/login`, `/registro`, `/perfil`, `/perfil/editar` | Ingreso con "recordarme", registro en dos pasos con usuario disponible en vivo, perfil público y edición de datos y contraseña |
| Mercado | `/explorar`, `/explorar/:id` | Filtros por intención, provincia, precio, estado y verificación guardados en la URL; detalle con reserva, cancelación, cierre de la transacción y denuncia |
| Colección | `/album`, `/album/catalogo`, `/album/valuacion` | Álbum tipo carpeta o grilla, catálogo con el mercado de cada carta, pedido de verificación y valuación según estado |
| Publicar | `/publicar` | Publicación individual o en lote desde el álbum, búsquedas de cartas y edición con vista previa en vivo |
| Comunidad | `/chats`, `/coincidencias`, `/usuarios/:id` | Chat con leídos y mensajes nuevos sin recargar, cruce entre búsquedas y publicaciones, reseñas con estrellas y etiquetas |
| Administración | `/admin`, `/admin/usuarios`, `/admin/moderacion`, `/admin/catalogo` | Métricas con gráficos accesibles, ABM de usuarios, moderación y ABM del catálogo con ajuste masivo de precios |

Además: notificaciones en la campana, modo oscuro persistente, diseño responsive y carga de cada pantalla bajo demanda.

## Estructura

```
src/
├── components/
│   ├── auth/       # Rutas protegidas por sesión y rol
│   ├── cards/      # Imagen y tarjeta de carta, sello de verificación
│   ├── charts/     # Gráficos en HTML y CSS con vista de tabla
│   ├── layout/     # Sidebar, topbar, menús y layouts de página
│   ├── listings/   # Tarjeta y etiquetas de publicaciones
│   ├── reviews/    # Calificación de transacciones
│   └── ui/         # Componentes base (Button, Input, Modal, Tabs, ErrorState, ...)
├── context/        # Sesión, notificaciones emergentes y tema
├── data/           # Constantes (provincias, estados, etiquetas)
├── hooks/          # useApi, useLiveApi, useAuth y otros hooks
├── pages/          # Una carpeta por pantalla, con sus subcomponentes
├── services/
│   ├── api/        # Cliente HTTP (tokens y renovación) y un módulo por recurso de la API
│   └── auth.js     # Login, registro y sesión
├── styles/         # Tokens de diseño y CSS global
└── utils/          # Formatos, validaciones y utilidades
```

Las pantallas no llaman a `fetch` directamente: usan los módulos de `src/services/api` a través de los
hooks `useApi` (carga, error y recarga) y `useLiveApi` (además se actualiza solo).

## Tecnologías

- React 19 y React Router 8
- Vite 8
- CSS Modules con tokens de diseño en variables CSS
- lucide-react para los íconos
- oxlint para el análisis estático
