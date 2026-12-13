# Riolup TCG — Frontend

Single-page application para comprar, vender e intercambiar cartas coleccionables entre coleccionistas.
Parcial 2 de Plataformas de Desarrollo (comisión ACN4AP) — Cabral, Pérez.

Construida solo con tecnologías de frontend: **HTML, CSS y JavaScript** (React + Vite).
No hay backend: los datos iniciales están hardcodeados en `src/data/seed` y todos los cambios se guardan en el `localStorage` del navegador.

## Cómo correrlo

Requiere Node.js 20 o superior.

```bash
npm install
npm run dev      # servidor de desarrollo en http://localhost:5173
npm run build    # genera la carpeta dist/ con HTML, CSS y JS compilados
npm run preview  # sirve el build en http://localhost:4173
npm run lint     # análisis estático con oxlint
```

## Conexión con la API

El frontend consume la API de la carpeta `backend/`, que tiene que estar corriendo. La dirección se
configura en el archivo `.env` (hay un ejemplo en `.env.example`):

```env
VITE_API_URL=http://localhost:8888/api
```

La sesión guarda el access token y el refresh token en el navegador (`localStorage` si se marca
"Recordarme", `sessionStorage` si no). Cuando el access token vence, el cliente pide uno nuevo con el
refresh token y repite la petición sin que el usuario lo note. Si la sesión ya no es válida (contraseña
cambiada, cuenta suspendida o refresh token vencido), se cierra y se avisa con un mensaje.

## Cómo correr el build (`dist`)

`dist/` contiene la aplicación compilada. Para verla hay que servirla con un servidor local;
**abrir `dist/index.html` con doble clic muestra la página en blanco**, porque los navegadores bloquean
los módulos de JavaScript cargados desde `file://`.

Desde la carpeta `frontend`, con cualquiera de estas dos opciones:

```bash
npm run build        # genera dist/ (si todavía no existe)
npm run preview      # la sirve en http://localhost:4173
```

```bash
npx serve -s dist    # la sirve en http://localhost:3000 (la primera vez pide instalar "serve": responder y)
```

Si se recibió solo la carpeta `dist`, sin `frontend`, alcanza con tener Node.js instalado y correr
`npx serve -s dist` desde la carpeta que la contiene. El flag `-s` hace que todas las rutas
(por ejemplo `/explorar` o `/admin`) carguen `index.html`, como necesita una SPA.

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

En la pantalla de login hay accesos de un clic para el admin y para Mati. Desde el menú del usuario,
"Restablecer datos de demo" vuelve todo al estado inicial.

## Roles

- **Coleccionista:** arma su álbum, publica cartas para vender, cambiar o buscar, reserva cartas de otros,
  chatea, califica transacciones y denuncia publicaciones.
- **Administrador:** tiene todo lo del coleccionista y además el panel de administración: métricas,
  gestión de usuarios (alta, edición, roles, suspensión y baja), moderación (verificación de cartas,
  denuncias, alertas de precio y reservas demoradas) y gestión del catálogo.

## Funcionalidades

| Área | Rutas | Qué se puede hacer |
|---|---|---|
| Cuenta | `/login`, `/registro`, `/perfil`, `/perfil/editar` | Ingreso con "recordarme", registro en dos pasos, perfil público y edición de datos y contraseña |
| Mercado | `/explorar`, `/explorar/:id` | Filtros por intención, provincia, precio, estado y verificación guardados en la URL; detalle con reserva, cancelación y cierre de la transacción |
| Colección | `/album`, `/album/catalogo`, `/album/valuacion` | Álbum tipo carpeta o grilla, catálogo para sumar cartas, pedido de verificación y valuación según estado |
| Publicar | `/publicar` | Publicación individual o en lote desde el álbum, búsquedas de cartas y edición con vista previa en vivo |
| Comunidad | `/chats`, `/coincidencias`, `/usuarios/:id` | Chat con leídos y respuestas rápidas, cruce entre búsquedas y publicaciones, reseñas con estrellas y etiquetas |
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
│   └── ui/         # Componentes base (Button, Input, Modal, Tabs, ...)
├── context/        # Sesión, notificaciones emergentes y tema
├── data/           # Constantes y datos iniciales (seed)
├── hooks/          # Hooks personalizados
├── pages/          # Una carpeta por pantalla, con sus subcomponentes
├── services/       # Reglas de negocio y acceso a datos en localStorage
├── styles/         # Tokens de diseño y CSS global
└── utils/          # Formatos, validaciones y utilidades
```

Las pantallas nunca leen el `localStorage` directamente: llaman a los servicios de `src/services`, que validan
las reglas de negocio y avisan a React de cada cambio. Así la interfaz se actualiza sola, incluso entre pestañas.

## Tecnologías

- React 19 y React Router 8
- Vite 8
- CSS Modules con tokens de diseño en variables CSS
- lucide-react para los íconos
- oxlint para el análisis estático
