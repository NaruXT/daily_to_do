# Visual Style Reference

## 1. Core Aesthetic

**"Calm AI Editorial"** — un planner/asistente de tareas conversacional que se viste como una revista minimalista en blanco y negro, con un único acento cálido y pastel que marca la presencia de la IA.

- **Filosofía de diseño en una frase**: la interfaz reduce todo a tipografía y espacio negativo en blanco/negro puro, y reserva el color exclusivamente para señalar "aquí vive la inteligencia artificial" (el chat, el degradado inferior, los estados activos).
- **Influencias clave / híbridos identificados**:
  - Editorial suizo / neo-grotesco (títulos grandes, alineados a la izquierda, sin decoración) — cercano a apps tipo Things 3 o Cron Calendar.
  - Lenguaje visual de Apple (recorte tipo Dynamic Island, tarjetas redondeadas, blur/glass en el mockup del teléfono, franja de calendario semanal estilo iOS).
  - Estética "AI ambient glow" (degradados suaves orgánicos tipo blob, similares a Siri/Google Gemini) usada como indicador de estado conversacional, no como color de marca dominante.

## 2. Color Palette

| Color | Hex | Contexto de uso |
|---|---|---|
| Negro tinta | `#000000` | Texto principal, títulos, iconografía, botones tipo píldora (fondo sólido) |
| Blanco puro | `#FFFFFF` | Fondo base de pantallas y tarjetas |
| Gris casi-blanco (fondo de tarjeta) | `#F6F6F6` – `#F7F7F7` | Fondo de burbujas de chat, contenedores de lista, superficies elevadas sutiles |
| Gris lavanda claro (panel secundario) | `#E5E4E8` – `#ECE7E8` | Fondo de paneles de chat/composición ("What would you like to do?") |
| Rosa empolvado (extremo cálido del degradado) | `#E4CACD` – `#E8C7C3` | Extremo izquierdo del blob degradado inferior y overlays de selección |
| Lavanda-periwinkle (extremo frío del degradado) | `#D4D5E9` – `#DAD1DE` | Extremo derecho del blob degradado inferior y overlays de selección |
| Dorado champán (acento de estado activo) | `#ECDBA4` – `#F0DEA6` | Círculo/toggle activado (ej. "Meditate"), único acento de color saturado fuera del degradado |

**Conteo total de colores: 7** (2 neutros absolutos, 2 grises intermedios, 2 tonos del degradado rosa→lavanda, 1 acento dorado).

> Nota de precisión: los valores se extrajeron por muestreo de píxeles (no estimación visual) sobre las 9 imágenes de referencia. No se detectó un rojo/coral saturado real en los números del calendario (M T W T F S S); lo que a simple vista parece "rojo" en los fines de semana es texto negro/gris renderizado sobre el degradado rosa-lavanda de fondo — se documenta así para evitar un hex inventado.

## 3. Typography System

- **Headline**: sans-serif geométrica/neo-grotesca de peso **bold/semibold**, tracking ajustado (negativo), tamaño grande (~28–34pt equivalente) — ej. "Free time", "Choose a time", "Invite Stephen". El estilo de letra (terminaciones rectas, "a" de doble piso, proporciones muy cercanas a SF Pro Display / Neue Montreal) sugiere una fuente tipo grotesco suizo contemporáneo.
- **Fecha/hora destacada**: mismo peso bold que los headlines pero usada como dato funcional (ej. "06 June Friday", "19:00", "17:30") — combina el día en negro bold con el mes en gris regular en la misma línea, creando jerarquía dentro de un solo bloque.
- **Texto secundario/body**: peso **regular**, color gris medio (~40–55% de negro), tamaño notablemente menor que el headline (~13–15pt equivalente) — usado en subtítulos ("You have several options to do"), metadatos ("Friend", ratings, "4/4"), y placeholders de chat ("What would you like to do?").
- **Estructura de jerarquía**: 3 niveles claros — (1) headline negro grande, (2) subtítulo/meta gris pequeño justo debajo, (3) contenido interactivo (chips, píldoras, tarjetas) con su propio texto bold corto. No hay un cuarto nivel; la jerarquía se mantiene deliberadamente plana.
- **Consideraciones especiales**: los números (horas, fechas, contador de pasos "1/4") usan proporciones tabulares/monoespaciadas de facto para alinear verticalmente en listas de horarios — importante si se replica en código (usar `font-variant-numeric: tabular-nums`).

## 4. Key Design Elements

- **Texturas y tratamientos**: superficies planas sin textura ni ruido; la única "textura" es el desenfoque suave (glow) del blob degradado, que simula un resplandor difuminado detrás de los controles inferiores — no es un gradiente lineal duro, sino uno orgánico con bordes muy suavizados.
- **Elementos gráficos**:
  - Blob de degradado inferior (rosa → lavanda) de forma orgánica/asimétrica, siempre anclado a la esquina inferior, que aloja los controles de acción global (chat, rayo/acciones rápidas, loop/historial).
  - Píldoras negras sólidas de esquinas totalmente redondeadas (`border-radius` completo) para toggles y CTAs primarios ("Meditate", "Wait for response", "To Invite Stephen").
  - Iconos circulares pequeños (~32–40px) con fondo blanco/gris y un solo glifo centrado (flechas, "+", check, drag handle "⠿").
  - Overlay de selección: el mismo degradado rosa→lavanda se reutiliza como fondo translúcido sobre la fila/tarjeta seleccionada (contacto elegido, restaurante elegido) — el color del blob "se contagia" al elemento activo, reforzando que el degradado = estado de la IA/selección activa.
  - Indicador de pasos tipo stepper minimalista ("1/4", "2/4", "3/4") sin barra de progreso visible más allá del número.
- **Estructura de layout y sistema de grilla**: layout de una sola columna, márgenes generosos, todo alineado a la izquierda salvo los CTAs inferiores centrados; tarjetas apiladas verticalmente con espaciado amplio entre bloques (mucho aire, sin bordes duros — la separación se logra por espacio en blanco, no por líneas divisorias).
- **Decisiones estilísticas únicas**:
  - Barra de entrada conversacional fija en la parte inferior ("Tap to chat") como patrón universal de toda la app — cada pantalla es en el fondo una conversación, aunque visualmente parezca un calendario o lista de tareas.
  - El mockup del teléfono en sí (funda transparente, isla de cámara tipo pastilla) es un marco de presentación, no parte del sistema visual de la app — se documenta aparte para no confundirlo con UI real.

## 5. Visual Concept

El puente conceptual del diseño es **"blanco y negro editorial + un único resplandor de color que marca dónde vive la IA"**. Todo el contenido funcional (calendario, tareas, contactos, restaurantes) se presenta en una paleta casi monocromática y tipográfica, como si fuera papel impreso; el degradado pastel rosa-lavanda funciona como un elemento semántico, no decorativo — aparece únicamente donde el usuario interactúa con el asistente conversacional o donde el sistema confirma una selección activa, actuando como el "pulso" de la IA dentro de una interfaz por lo demás silenciosa. El dorado del toggle activado es la única excepción, reservada para un estado "encendido" puntual (hábito/rutina activa).

**Casos de uso ideales**: apps de productividad personal, planners diarios, asistentes conversacionales de tareas/calendario, herramientas que quieren transmitir calma y precisión editorial en vez de un aspecto colorido o gamificado — encaja de forma natural con un daily to-do app que ya distingue entre "hoy" (interactivo) y "pasado" (solo lectura, más silencioso).
