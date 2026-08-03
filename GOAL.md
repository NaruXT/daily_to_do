# Objetivo del proyecto

Construir en este repositorio una aplicación web de to-dos de una sola página con inicio de sesión mediante Google o GitHub.

El proyecto se divide en dos fases: la **Fase 1** entrega una app de to-dos diarios funcional y validada; la **Fase 2** añade una capa de desarrollo personal que clasifica cada tarea en un factor de vida y visualiza el balance a lo largo del tiempo. La Fase 2 se construye sobre una Fase 1 ya completa y validada.

## Fase 1 — To-do diario (alcance base)

### Comportamiento esperado

- Cada usuario autenticado puede crear y editar sus to-dos del día actual.
- Cada to-do del día actual puede marcarse como hecho con un clic.
- Los to-dos del día actual también se pueden eliminar y reordenar (arrastrar y soltar, con botones subir/bajar como alternativa accesible/móvil).
- El "día actual" se calcula según la zona horaria del navegador del usuario, no la del servidor.
- La interfaz permite ir fácilmente a fechas pasadas, incluyendo una y dos semanas atrás, mediante flechas día por día, atajos rápidos a "hace 1 semana"/"hace 2 semanas" y un selector de calendario para cualquier fecha pasada sin límite. También hay un atajo para volver rápido a "hoy".
- Al consultar una fecha pasada, sus to-dos se muestran en modo completamente de solo lectura: no se pueden crear, editar, eliminar, reordenar, marcar como hechos ni desmarcar.
- La fecha consultada se refleja en la URL de la página única (`/?date=YYYY-MM-DD`), permitiendo refrescar, compartir o usar el botón "atrás" del navegador sin perder la fecha seleccionada.
- Existe un botón visible de cerrar sesión.

### Alcance y validación

- La autenticación debe ofrecer Google y GitHub, mediante Auth.js (NextAuth v5).
- El login está abierto a cualquier cuenta de Google o GitHub (sin lista blanca de usuarios permitidos).
- La experiencia principal ocurre en una sola página.
- La Fase 1 se considera completada cuando los flujos relevantes estén cubiertos por pruebas, `npm run lint` y `npm run build` finalicen correctamente.
- Las pruebas se implementan con Vitest, cubriendo la lógica de servidor (server actions, cálculo del día según zona horaria, reglas de solo-lectura) mockeando la sesión de usuario. No se incluyen pruebas e2e con navegador real.

### Infraestructura

- Despliegue en Vercel.
- Base de datos Postgres gestionada vía Neon (integración de Vercel), para persistir datos entre sesiones y dispositivos.
- ORM: Drizzle, con el adapter de Auth.js (`@auth/drizzle-adapter`).
- Gestor de paquetes: Bun (ya presente vía `bun.lock`); los scripts de validación (`npm run lint`, `npm run build`) siguen siendo scripts de `package.json`, independientes del gestor usado para instalar dependencias.

### Decisiones pendientes (Fase 1)

- Proporcionar las credenciales OAuth reales de Google y GitHub (`client_id`/`client_secret`) antes de poder verificar el inicio de sesión real. Mientras tanto, el flujo se construye con las variables de entorno esperadas mas sin valores reales.

### Referencias

- Estilo visual: `docs/visual-style-reference.md` — paleta, tipografía y lenguaje de diseño ("Calm AI Editorial": minimalista blanco/negro con un único acento de degradado pastel) que debe guiar la implementación de la UI de ambas fases.

## Fase 2 — Factores de vida y desarrollo personal (islas)

### Concepto

Lo que diferencia esta app de un to-do tradicional: cada tarea se asocia automáticamente, mediante IA, a uno de los 5 elementos esenciales del bienestar según el modelo de Gallup — **Carrera, Social, Financiero, Físico y Comunidad**. Esa asociación se representa visualmente como islas que crecen o se fortalecen con constancia, permitiendo ver de forma intuitiva si el día a día está balanceado entre estas dimensiones o si alguna se está descuidando sin darse cuenta. La meta de fondo: que la app dé una lectura honesta de en qué se invierte realmente el tiempo y la energía, y ayude activamente a mejorar donde hay menos consistencia.

### Clasificación por IA

- Cada tarea se clasifica automáticamente contra el catálogo fijo de 5 dimensiones de Gallup.
- La IA devuelve una **distribución de pesos** entre las 5 dimensiones por tarea (no una categoría única). Si una tarea calza claramente en una, se ve con color/identidad fuerte; si toca varias áreas a la vez, se representa combinando visualmente los colores en proporción a sus pesos, sin penalizar.
- La clasificación se ejecuta **de forma asíncrona en segundo plano** justo después de guardar la tarea; no bloquea la creación.
- El proveedor y modelo de IA son **configurables por usuario** desde una pantalla de Ajustes, incluyendo su propia API key (guardada cifrada). Valor por defecto recomendado: Claude Haiku vía la API de Anthropic.
- Si el usuario no ha configurado un proveedor/API key, las tareas quedan sin clasificar (neutras) hasta que lo haga; esto nunca bloquea la creación ni edición de tareas.

### Corrección y aprendizaje adaptativo

- El usuario puede corregir manualmente la clasificación asignada por la IA a cualquier tarea.
- Las correcciones alimentan un **few-shot dinámico**: las correcciones recientes se inyectan como ejemplos en el prompt de clasificación para adaptar el comportamiento futuro de la IA.
- Para evitar que un solo usuario sesgue el modelo de forma maliciosa o accidental, las correcciones se validan de forma cruzada: se agrupan por **par de categorías** (origen→destino) de forma agregada entre todos los usuarios de la app (sin compartir el texto literal de las tareas), y una corrección de par de categorías solo se incorpora al few-shot compartido cuando **al menos 3 usuarios distintos** la han hecho de forma independiente.

### Islas y vitalidad

- El tamaño/vitalidad de cada isla se calcula únicamente a partir de tareas **completadas** (no de todas las creadas) — refleja esfuerzo real ejecutado, no intención.
- Usa un modelo de **decaimiento por ventana reciente** (ej. últimos 30 días, con más peso a lo más reciente) en lugar de un acumulado permanente, de modo que una dimensión descuidada recientemente se vea visualmente más pequeña/apagada, incluso si tuvo mucha actividad en el pasado.
- Representación **abstracta/geométrica** (formas tipo blob que cambian de tamaño, color y opacidad/brillo según su vitalidad), coherente con el lenguaje minimalista de `docs/visual-style-reference.md` — no ilustración literal estilo Inside Out.
- Un resumen pequeño de las 5 islas está siempre visible en la página principal, junto a los to-dos del día.

### Analítica (radar, mes, año)

- Vista de radar (5 ejes = 5 dimensiones) como componente único reutilizable, parametrizado por periodo:
  - **Estado actual**: mismos datos que las islas (ventana de 30 días con decaimiento).
  - **Mes / Año**: suma fija de los pesos de tareas completadas dentro de ese periodo calendario específico, sin decaimiento (es una foto del pasado, no algo que decae).
- El radar detallado y las vistas de mes/año viven en una pantalla analítica dedicada, separada de la página principal (similar a Ajustes) — no sobrecargan la vista diaria de tareas.

### Ayuda activa de la IA

- **Insights pasivos**: al visitar la pantalla analítica, la IA genera un texto corto señalando patrones detectados (ej. dimensión más descuidada y desde hace cuánto).
- **Sugerencias activas**: al crear una nueva tarea, el usuario puede pedir a la IA que sugiera una tarea para la dimensión más descuidada.
- Ambos se calculan solo dentro de la sesión del usuario (al visitar la pantalla o al pedirlo explícitamente) — no hay notificaciones push ni email.

### Decisiones pendientes (Fase 2)

- Definir el catálogo completo de proveedores/modelos de IA soportados en la pantalla de Ajustes más allá del valor por defecto (Claude Haiku vía Anthropic).
- Diseñar el esquema de datos para el registro agregado de correcciones cruzadas entre usuarios (tabla compartida de pares de categorías, sin texto de tareas).
