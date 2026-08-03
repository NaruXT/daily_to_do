---
shaping: true
---

# Fase 1 — Arquitectura de implementación — Shaping

Fuente de verdad para el *qué* de Fase 1: `GOAL.md` (raíz del repo). Este documento shapea el *cómo*: la arquitectura técnica de implementación.

## Requirements (R)

| ID | Requirement | Status |
|----|-------------|--------|
| R0 | Auth con Google + GitHub vía Auth.js v5, adapter Drizzle sobre Postgres/Neon | Core goal |
| R1 | Modelo de datos soporta to-dos por usuario con: texto, estado hecho/no-hecho, orden, fecha asociada | Core goal |
| R2 | El "día actual" se calcula en el navegador del usuario (zona horaria local), no en el servidor | Must-have |
| R3 | La fecha visible se refleja en la URL (`/?date=YYYY-MM-DD`); refresh, compartir y botón "atrás" preservan la fecha | Must-have |
| R4 | Fechas pasadas son de solo lectura reforzado en servidor (no solo ocultar botones en UI) — crear/editar/eliminar/reordenar/marcar en fecha pasada debe rechazarse aunque se intente vía request directo | Must-have |
| R5 | Reordenar to-dos soporta drag-and-drop con alternativa de botones subir/bajar (accesible/móvil) | Must-have |
| R6 | Lógica de servidor cubierta por Vitest: server actions, cálculo de fecha por zona horaria, reglas de solo-lectura, con sesión de usuario mockeada | Must-have |
| R7 | `npm run lint` y `npm run build` deben terminar sin errores | Must-have |
| R8 | Login sin credenciales OAuth reales todavía — el flujo se construye contra variables de entorno esperadas, sin bloquear el resto del desarrollo | Undecided |
| R9 | El servidor no debe confiar ciegamente en la fecha "hoy" que reporta el cliente — necesita un límite de sanity-check (rango de offset horario válido) para que la fecha de completado sea confiable como dato para Fase 2 | Undecided |

---

## A: Server Components + Server Actions con DAL

| Part | Mechanism | Flag |
|------|-----------|:----:|
| **A1** | **Auth setup** — Auth.js v5, providers Google+GitHub, `@auth/drizzle-adapter` sobre Neon | |
| A1.1 | Estrategia de sesión: **JWT** — decidido por menos roundtrips a Neon por request (cada Server Component en `/` llama `auth()`); revocación server-side no es un requisito hoy | |
| **A2** | **Modelo de datos** — tabla `todos`: id, userId, text, done, position, date (string `YYYY-MM-DD`), createdAt | |
| **A3** | **Date-routing** — Server Component en `/` lee `searchParams.date`, valida formato, hace fetch server-side de los todos de esa fecha para ese usuario | |
| A3.1 | Si no hay `?date=`: Client Component calcula "hoy" localmente y hace `router.replace('/?date=...')` (bootstrap solo-cliente). Se descartó cookie de timezone + `proxy.ts` (evitaría el flash en visitas repetidas, pero en este producto la navegación entre fechas ya es client-side con `?date=` en la URL — el caso sin fecha solo ocurre en primera visita o URL escrita a mano — YAGNI) | |
| **A4** | **Guard de mutabilidad (DAL)** — función `assertMutable(todoDate, clientToday)` llamada desde cada server action antes de mutar | |
| A4.1 | `clientToday` viaja como argumento explícito en cada acción (no se infiere en servidor) | |
| A4.2 | Sanity-check: rechaza si `clientToday` se desvía del UTC del servidor fuera de un rango de offset horario válido (−12 a +14h) → satisface R9 | |
| **A5** | **CRUD & reorder server actions** — createTodo, updateTodo, deleteTodo, toggleDone, reorderTodos; cada una valida ownership (`userId` de la sesión) + llama A4 + usa `revalidatePath`/`updateTag` | |
| **A6** | **Mecanismo de reorder** | |
| A6.1 | Campo `position`: índice entero con renumeración transaccional al reordenar (escala por día es pequeña y de un solo usuario; lexoRank sería sobre-ingeniería) | |
| A6.2 | Librería: **dnd-kit** — accesible, soporte táctil/teclado, converge con el fallback de botones subir/bajar en el mismo server action de reorder | |
| **A7** | **Vitest setup** — mock de `auth()`, tests directos sobre A4 (guard de mutabilidad), cálculo de fecha, y las server actions de A5 | |

### Notas de decisiones descartadas

- **Database session** (en vez de JWT): descartada — ningún requirement pide revocación server-side inmediata; añadiría un roundtrip extra a Neon en cada carga de página sin beneficio.
- **LexoRank/clave fraccional** (en vez de índice entero): descartada — sobre-ingeniería para listas cortas de un solo usuario por día.
- **HTML5 drag-and-drop nativo** (en vez de dnd-kit): descartada — mal soporte táctil/teclado, obligaría a construir la capa de accesibilidad que R5 exige desde cero.
- **Cookie de timezone + `proxy.ts`** (en vez de bootstrap solo-cliente): descartada — evita un flash que en la práctica es poco frecuente dado el patrón de navegación client-side con `?date=`.

---

## Fit Check: R × A

| Req | Requirement | Status | A |
|-----|-------------|--------|:---:|
| R0 | Auth Google+GitHub, Auth.js v5 + Drizzle sobre Neon | Core goal | ✅ |
| R1 | Modelo de datos: texto, hecho, orden, fecha | Core goal | ✅ |
| R2 | "Hoy" calculado en navegador | Must-have | ✅ |
| R3 | URL refleja fecha, sobrevive refresh/back | Must-have | ✅ |
| R4 | Solo-lectura reforzado en servidor | Must-have | ✅ |
| R5 | Reorder DnD + fallback botones | Must-have | ✅ |
| R6 | Vitest cubre server actions, fecha, reglas de solo-lectura | Must-have | ✅ |
| R7 | lint + build sin errores | Must-have | ✅ |
| R8 | Sin credenciales OAuth reales aún, no bloquea | Undecided | ✅ |
| R9 | Sanity-check de `clientToday` en servidor | Undecided | ✅ |

Shape A pasa todos los requirements sin flags pendientes.

## Referencias consultadas

- `node_modules/next/dist/docs/01-app/02-guides/server-actions.md` — patrón de DAL, ownership checks, `revalidatePath`/`updateTag`, seguridad de Server Actions en esta versión de Next.js.
- `node_modules/next/dist/docs/01-app/01-getting-started/16-proxy.md` — confirma que `proxy.ts` reemplaza a `middleware.ts` en Next.js 16 (mismo comportamiento, nuevo nombre).

## Breadboard: Shape A

Detalle de A1–A7 en afordancias concretas. Nombres de mecanismos (`revalidatePath`, `updateTag`, `router.replace`/`router.push`) verificados contra `node_modules/next/dist/docs/01-app/02-guides/server-actions.md` y `.../04-functions/use-router.md` de esta versión de Next.js.

Las tablas son la fuente de verdad. La columna **Slice** asigna cada afordancia a su incremento vertical (ver sección de Slicing más abajo) — evita mantener tablas duplicadas por slice.

### Places

| # | Place | Descripción |
|---|-------|-------------|
| P0 | Sign-In Page | No autenticado — botones Google/GitHub |
| P1 | Todo Page | Página única (raíz `/`); solo-lectura condicional cuando `date ≠ clientToday` |
| P1.1 | Date Navigator | Subplace de P1: display de fecha, flechas, atajos, calendario |
| P1.2 | Todo List | Subplace de P1: input de alta, filas de to-do (toggle/editar/eliminar/drag) |
| P2 | Backend | Auth.js (providers, `@auth/drizzle-adapter`, JWT), Server Actions, DAL, Drizzle/Neon |

### Data Stores

| # | Place | Store | Descripción |
|---|-------|-------|-------------|
| S1 | P2 | `users` (tabla adapter) | Identidad de usuario OAuth |
| S2 | P2 | `accounts` (tabla adapter) | Cuentas Google/GitHub vinculadas |
| S3 | P2 | `todos` (A2) | id, userId, text, done, position, date, createdAt |
| S4 | P2 | JWT session cookie (A1.1) | Codifica `userId`; leído por `auth()` en cada request |
| S5 | P1 | Browser URL `?date=` | Fecha visible actual (R3) — sobrevive refresh/back/compartir |
| S6 | P1 | `clientToday` (memoria, por mount) | "Hoy" en tz del navegador (R2); viaja explícito como argumento a cada mutación (A4.1) |

### UI Affordances

| # | Place | Componente | Afordancia | Control | Wires Out | Returns To | Slice |
|---|-------|------------|------------|---------|-----------|------------|:---:|
| U1 | P0 | signin-page | "Continuar con Google" | click | → N1 | — | V1 |
| U2 | P0 | signin-page | "Continuar con GitHub" | click | → N2 | — | V1 |
| U3 | P1 | page-shell | skeleton de bootstrap | render | — | — | V1 |
| U4 | P1 | page-shell | botón Cerrar sesión | click | → N3 | — | V1 |
| U5 | P1 | page-shell | banner "solo lectura" | render | — | — | V6 |
| U6 | P1.1 | date-nav | display de fecha actual | render | — | — | V1 |
| U7 | P1.1 | date-nav | atajo "Hoy" | click | → N12 | — | V6 |
| U8 | P1.1 | date-nav | flecha día anterior | click | → N12 | — | V6 |
| U9 | P1.1 | date-nav | flecha día siguiente | click | → N12 | — | V6 |
| U10 | P1.1 | date-nav | atajo "hace 1 semana" | click | → N12 | — | V7 |
| U11 | P1.1 | date-nav | atajo "hace 2 semanas" | click | → N12 | — | V7 |
| U12 | P1.1 | date-nav | toggle calendario | click | → N13 | — | V7 |
| U13 | P1.1 | date-nav | celda de día en calendario | click | → N12 | — | V7 |
| U14 | P1.2 | todo-list | input de alta | type | → N17 | — | V2 |
| U15 | P1.2 | todo-list | submit de alta | click/enter | → N17 | — | V2 |
| U16 | P1.2 | todo-list | spinner de carga | render | — | — | V1 |
| U17 | P1.2 | todo-list | mensaje "sin to-dos" | render | — | — | V1 |
| U18 | P1.2 | todo-list | lista de filas | render | → U19,U20,U22,U23,U24 | — | V2 |
| U19 | P1.2 | todo-row | checkbox | click | → N20 | — | V3 |
| U20 | P1.2 | todo-row | texto (click para editar) | click | → N18 | — | V4 |
| U21 | P1.2 | todo-row | input de edición inline | type/blur/enter | → N19 | — | V4 |
| U22 | P1.2 | todo-row | botón eliminar | click | → N21 | — | V4 |
| U23 | P1.2 | todo-row | drag handle (dnd-kit) | drag | → N22 | — | V5 |
| U24 | P1.2 | todo-row | botones subir/bajar | click | → N23 | — | V5 |

### Code Affordances

| # | Place | Componente | Afordancia | Control | Wires Out | Returns To | Slice |
|---|-------|------------|------------|---------|-----------|------------|:---:|
| N1 | P0 | signin-page | `signIn('google')` | call | → N49 | — | V1 |
| N2 | P0 | signin-page | `signIn('github')` | call | → N49 | — | V1 |
| N3 | P1 | page-shell | `signOut()` | call | → N52 | — | V1 |
| N4 | P1 | root layout | `auth()` (lee S4) | call | → N5 | — | V1 |
| N5 | P1 | root layout | ¿sesión? (cond) | conditional | → P0 (no) / → N6 (sí) | — | V1 |
| N6 | P1 | page (RSC) | lee `searchParams.date` | read | → N7 | — | V1 |
| N7 | P1 | page (RSC) | ¿`date` presente? (cond) | conditional | → N14 (sí) / → N8 (no) | — | V1 |
| N8 | P1 | page-shell | renderiza skeleton | render | → U3, → N9 | — | V1 |
| N9 | P1 | page-shell (client) | efecto de bootstrap (`useEffect`, once) — A3.1 | call | → N10 | — | V1 |
| N10 | P1 | page-shell | `getClientToday()` (tz navegador) | call | → S6 (write), → N11 | — | V1 |
| N11 | P1 | page-shell | `router.replace('/?date='+hoy)` | call | → N6 | — | V1 |
| N12 | P1.1 | date-nav | `router.push('/?date='+destino)` | call | → N6 | — | V6 |
| N13 | P1.1 | date-nav | toggle calendario (estado local) | call | → U13 | — | V7 |
| N14 | P1 | page (RSC) | fetch: `getTodosForDate(session.user.id, date)` | call | → N44 | → U16, U17, U18 | V1 |
| N16 | P1 | page-shell | `isPastDate = date !== clientToday(S6)` | compute | → U5, U14, U19, U20, U22, U23, U24 | — | V6 |
| N17 | P1.2 | todo-list | `createTodo(text, date, clientToday)` (A5) | call | → N40 | — | V2 |
| N18 | P1.2 | todo-row | toggle modo-edición (estado local) | call | → U21 | — | V4 |
| N19 | P1.2 | todo-row | `updateTodo(id, text, clientToday)` (A5) | call | → N41 | — | V4 |
| N20 | P1.2 | todo-row | `toggleDone(id, clientToday)` (A5) | call | → N42 | — | V3 |
| N21 | P1.2 | todo-row | `deleteTodo(id, clientToday)` (A5) | call | → N43 | — | V4 |
| N22 | P1.2 | todo-list | dnd-kit `onDragEnd` → nuevo orden (A6.2) | call | → N24 | — | V5 |
| N23 | P1.2 | todo-row | handler subir/bajar → nuevo orden (A6.2 fallback) | call | → N24 | — | V5 |
| N24 | P1.2 | todo-list | `reorderTodos(orderedIds, clientToday)` (A5) | call | → N45 | — | V5 |
| N40 | P2 | actions | `createTodo` — ownership desde sesión, no del payload | call | → N46, → S3 (write), → N48 | — | V2 |
| N41 | P2 | actions | `updateTodo` — idem ownership | call | → N46, → S3 (write), → N48 | — | V4 |
| N42 | P2 | actions | `toggleDone` — idem ownership | call | → N46, → S3 (write), → N48 | — | V3 |
| N43 | P2 | actions | `deleteTodo` — idem ownership | call | → N46, → S3 (write), → N48 | — | V4 |
| N44 | P2 | dal | `getTodosForDate(userId, date)` | call | → S3 (read) | → N14 | V1 |
| N45 | P2 | actions | `reorderTodos` — ownership + renumeración transaccional (A6.1) | call | → N46, → S3 (write), → N48 | — | V5 |
| N46 | P2 | dal | `assertMutable(todoDate, clientToday)` (A4) | call | → N47 | → N40,N41,N42,N43,N45 (rechaza si no mutable) | V2 |
| N47 | P2 | dal | sanity-check de offset: `clientToday` dentro de rango UTC válido (−12..+14) (A4.2 / R9) | call | — | → N46 | V2 |
| N48 | P2 | actions | `revalidatePath('/')` / `updateTag` (A5) — re-render en el mismo roundtrip | call | → N6 | — | V2 |
| N49 | P2 | auth | callback de provider OAuth (Google/GitHub) | call | → N50 | — | V1 |
| N50 | P2 | auth | `@auth/drizzle-adapter` upsert user/account | call | → S1 (write), → S2 (write), → N51 | — | V1 |
| N51 | P2 | auth | JWT session callback embebe `userId` (A1.1) | call | → S4 (write), → P1 | — | V1 |
| N52 | P2 | auth | `signOut()` handler — limpia sesión | call | → S4 (clear), → P0 | — | V1 |

**Notas de wiring:**
- `S5 -.-> N6, U6, N16` — la URL alimenta la lectura del Server Component, el display de fecha, y el cálculo de `isPastDate`.
- `S6 -.-> N16, N17, N19, N20, N21, N24` — `clientToday` viaja como argumento explícito a cada acción mutadora (A4.1), no se infiere en servidor.
- `N48 → N6` es el mecanismo del "single response carries data and UI": la Server Action revalida y el roundtrip ya trae el RSC re-renderizado — no hace falta un fetch de seguimiento.
- U16 (spinner) se reutiliza tanto para la carga inicial (vía N14/Suspense) como para el estado pendiente de cada mutación (vía `useTransition` en N17/19/20/21/24) — no se modela como afordancias separadas.
- A7 (setup de Vitest) no aparece como afordancia: no es algo que un usuario final acciona. Se aplica de forma transversal a cada slice (ver nota en Slicing).

### Diagrama (vista de Places y flujo principal)

```mermaid
flowchart TB
    subgraph P0["P0: Sign-In Page"]
        U1["U1: Continuar con Google"]
        U2["U2: Continuar con GitHub"]
    end

    subgraph P2["P2: Backend"]
        N49["N49: OAuth callback"]
        N50["N50: adapter upsert"]
        N51["N51: JWT session callback"]
        N52["N52: signOut() handler"]
        S1["S1: users"]
        S2["S2: accounts"]
        S4["S4: JWT cookie"]
        S3["S3: todos"]
        N44["N44: getTodosForDate()"]
        mutation[["CHUNK: mutation server action\n(ownership + assertMutable + write + revalidate)"]]

        N49 --> N50
        N50 --> S1
        N50 --> S2
        N50 --> N51
        N51 --> S4
        N52 -.-> S4
        N44 --> S3
        mutation --> S3
        mutation --> N44
    end

    subgraph P1["P1: Todo Page"]
        N4["N4: auth()"]
        N6["N6: searchParams.date"]
        N9["N9: bootstrap effect"]
        N14["N14: fetch todos"]
        N16["N16: isPastDate"]
        S5["S5: URL ?date="]
        S6["S6: clientToday"]

        subgraph P1_1["P1.1: Date Navigator"]
            navUI[["U6-U13: display + nav + calendario"]]
            N12["N12: router.push"]
        end

        subgraph P1_2["P1.2: Todo List"]
            listUI[["U14-U24: alta, filas, drag, editar"]]
            mutClient[["N17,19,20,21,24: llamadas a Server Actions"]]
        end
    end

    U1 --> N49
    U2 --> N49
    N51 -.->|redirect| P1
    N52 -.->|redirect| P0

    N4 --> N6
    N6 --> N9
    N9 -->|getClientToday| S6
    N9 --> N6
    N6 --> N14
    N14 --> N44
    S5 -.-> N6
    S5 -.-> N16
    S6 -.-> N16
    N16 --> listUI

    navUI --> N12
    N12 --> N6
    N12 -.-> S5

    listUI --> mutClient
    mutClient --> mutation
    mutation -.->|revalidatePath/updateTag| N14

    classDef ui fill:#ffb6c1,stroke:#d87093,color:#000
    classDef nonui fill:#d3d3d3,stroke:#808080,color:#000
    classDef store fill:#e6e6fa,stroke:#9370db,color:#000
    classDef chunk fill:#b3e5fc,stroke:#0288d1,color:#000,stroke-width:2px

    class U1,U2,navUI,listUI ui
    class N4,N6,N9,N12,N14,N16,N44,N49,N50,N51,N52 nonui
    class S1,S2,S3,S4,S5,S6 store
    class mutation,mutClient chunk
```

*(Diagrama de orientación a nivel de Places — las tablas arriba son la fuente de verdad completa, nodo por nodo.)*

## Slicing en incrementos verticales

Cada slice es demostrable end-to-end (UI + server action + DB). La columna **Slice** en las tablas arriba asigna cada afordancia a su incremento.

| # | Slice | Mecanismo (parts de Shape A) | Demo |
|---|-------|-------------------------------|------|
| V1 | Auth & Shell | A1 (auth+JWT), A2 (schema existe), A3.1 (bootstrap) | Iniciar sesión con Google o GitHub, aterrizar en la fecha de hoy con lista vacía, cerrar sesión. |
| V2 | Crear to-do | A4 (guard, primer uso real), A5 (`createTodo`) | Escribir un to-do y presionar Enter — aparece y sobrevive un refresh. |
| V3 | Marcar hecho | A5 (`toggleDone`) | Clic en el checkbox de un to-do — se marca hecho y persiste. |
| V4 | Editar y eliminar | A5 (`updateTodo`, `deleteTodo`) | Editar el texto de un to-do inline; eliminar un to-do. |
| V5 | Reordenar | A6 (dnd-kit + fallback de botones), A5 (`reorderTodos`) | Arrastrar to-dos para reordenar, o usar los botones subir/bajar. |
| V6 | Navegación de fecha & solo-lectura | A3 (date-routing restante), A4.2/R9 (sanity-check), R4 (solo-lectura reforzada en servidor) | Ir a "ayer" — la lista se ve de solo lectura; una request directa de mutación contra una fecha pasada es rechazada por el servidor. |
| V7 | Navegación rápida | A3 (atajos restantes) | Saltar a "hace 1 semana", o elegir cualquier fecha pasada desde el calendario. |

**Nota sobre A7 (Vitest):** no es un slice — R6 exige que la lógica de servidor de cada slice (guard de A4, cálculo de fecha, server actions) se cubra con Vitest *a medida que se construye ese slice*, no como incremento aparte al final.

**Nota sobre N12/N16/N46/N47:** varias afordancias de código se introducen en un slice temprano pero su comportamiento completo solo se vuelve demostrable en un slice posterior (ej. `assertMutable`/el sanity-check de N46/N47 existen desde V2 como defensa server-side, pero el escenario "ve a una fecha pasada y la mutación se rechaza" solo es demostrable end-to-end en V6, una vez que la navegación de fechas existe). Esto es normal — ver "Wires to Future Slices" en la skill de breadboarding.

## Próximos pasos

- [x] Breadboard de Shape A (afordancias UI/no-UI concretas y wiring).
- [x] Slicing en incrementos verticales demostrables.
- [ ] Empezar implementación de V1 (Auth & Shell) — instalar Auth.js v5, Drizzle, `@auth/drizzle-adapter`; confirmar versión de Auth.js contra su changelog antes de escribir código de auth (AGENTS.md: esta versión de Next.js puede tener requisitos distintos a los de memoria/entrenamiento).
