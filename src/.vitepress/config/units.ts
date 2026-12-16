// ============================================================================
// CONFIGURACIÓN DE UNIDADES — Navegación y Contenidos
// ============================================================================
//
// 👤 EDITA ESTE ARCHIVO para definir los módulos/unidades del curso
//    y su navegación (navbar y sidebar).
//
// CONCEPTOS CLAVE:
//   Unidad (unit) — Un bloque de contenido con su propia navegación.
//                   Aquí, cada unidad es una sesión del módulo.
//   Navbar        — Menú horizontal en la barra superior.
//   Sidebar       — Panel de navegación lateral izquierdo.
//   code          — Prefijo de URL de los archivos de esta unidad.
//                   Ejemplo: code = 's1' → los links apuntan a /s1/...
//
// FLUJO RÁPIDO:
//   1. Crea los archivos .md en src/<code>/contenidos/
//   2. Añade los links aquí (en navbar y sidebar)
//   3. El sistema detecta todas las unidades automáticamente:
//        /<code>/ → carga el sidebar de esa unidad
//        /        → raíz sin sidebar (guía didáctica)
//
// ============================================================================

import { DefaultTheme } from 'vitepress'
import type { NavGroup } from '../shared/navigation'

// ============================================================================
// 1. NAVBARS Y SIDEBARS
// ============================================================================

// ── Sesión 1 · Gestión de proyectos ────────────────────────────────────────
const s1Items: DefaultTheme.SidebarItem[] = [
  { text: 'Inicio', link: '/contenidos/' },
  { text: '1. Fundamentos de la gestión de proyectos', link: '/contenidos/capitulo-1-fundamentos' },
  { text: '2. Metodologías. El MVP', link: '/contenidos/capitulo-2-metodologias-el-mvp' },
  { text: '3. Iniciación MVP', link: '/contenidos/capitulo-3-iniciacion-mvp' },
  { text: '4. Planificación Ágil', link: '/contenidos/capitulo-4-planificacion-agil' },
  { text: '5. Construcción, Medición y Aprendizaje', link: '/contenidos/capitulo-5-construccion-medicion-aprendizaje' },
  { text: '6. Lanzamiento', link: '/contenidos/capitulo-6-lanzamiento' },
  { text: '7. Triple restricción', link: '/contenidos/capitulo-7-triple-restriccion' },
  { text: '8. Roles', link: '/contenidos/capitulo-8-roles' },
]

const s1Sidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Gestión de proyectos',
    collapsed: false,
    items: s1Items,
  },
]

// ── Sesión 2 · Metodologías Ágiles. Scrum ──────────────────────────────────
const s2Items: DefaultTheme.SidebarItem[] = [
  { text: 'Inicio', link: '/contenidos/' },
  { text: '1. Metodologías', link: '/contenidos/capitulo-1-metodologias' },
  { text: '2. Metodologías Tradicionales', link: '/contenidos/capitulo-2-tradicional' },
  { text: '3. Metodologías Ágiles', link: '/contenidos/capitulo-3-agil' },
  { text: '4. Scrum (I)', link: '/contenidos/capitulo-4-scrum-1' },
  { text: '5. Scrum (II)', link: '/contenidos/capitulo-5-scrum-2' },
  { text: '6. Scrum (III)', link: '/contenidos/capitulo-6-scrum-3' },
  { text: '7. Ejemplo práctico', link: '/contenidos/capitulo-7-ejemplo-scrum' },
]

const s2Sidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Metodologías Ágiles. Scrum',
    collapsed: false,
    items: s2Items,
  },
]

// ── Sesión 3 · Requisitos──────────────────────────────────
const s3Items: DefaultTheme.SidebarItem[] = [
  { text: 'Inicio', link: '/contenidos/' },
  { text: '1. Requisitos', link: '/contenidos/capitulo-1-requisitos' },
  { text: '2. Historias de usuario', link: '/contenidos/capitulo-2-historias-usuario' },
  { text: '3. Criterios de aceptación', link: '/contenidos/capitulo-3-criterios-aceptacion' },
  { text: '4. Estimación', link: '/contenidos/capitulo-4-estimacion' },
  { text: '5. Invest', link: '/contenidos/capitulo-5-invest' },
  { text: '6. Priorización', link: '/contenidos/capitulo-6-priorizacion' },
  { text: '7. Casos vs historias', link: '/contenidos/capitulo-7-casos-vs-historias' },
]

const s3Sidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Requisitos',
    collapsed: false,
    items: s3Items,
  },
]

// ── Sesión 4 · Diagrama
const s4Items: DefaultTheme.SidebarItem[] = [
  { text: 'Inicio', link: '/contenidos/' },
  { text: '1. Arquitectura del Software', link: '/contenidos/capitulo-1-arquitectura-software' },
  { text: '2. Diagramas de alto nivel', link: '/contenidos/capitulo-2-diagramas-alto-nivel' },
  { text: '3. Diagramas de despliegue', link: '/contenidos/capitulo-3-despliegue-infraestructura' },
  { text: '4. Diagramas de casos de uso', link: '/contenidos/capitulo-4-diagramas-cu' },
  { text: '5. Diagramas entidad relación', link: '/contenidos/capitulo-5-diagramas-er' },
  { text: '6. Diagramas de secuencia', link: '/contenidos/capitulo-6-diagramas-se' },
  { text: '7. Herramientas visuales', link: '/contenidos/capitulo-7-herramientas-visuales' },
  { text: '8. Herramientas de código', link: '/contenidos/capitulo-8-herramientas-codigo' },
  { text: '9. Práctica', link: '/contenidos/capitulo-9-practica' },
]

const s4Sidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Diagramas',
    collapsed: false,
    items: s4Items,
  },
]

// ── Sesión 5 · Patrones
const s5Items: DefaultTheme.SidebarItem[] = [
  { text: 'Inicio', link: '/contenidos/' },
  { text: '1. Creacionales (I)', link: '/contenidos/capitulo-1-creacionales-singleton' },
  { text: '2. Creacionales (II)', link: '/contenidos/capitulo-2-creacionales-fabricas' },
  { text: '3. MVC. MVVM', link: '/contenidos/capitulo-3-mvc-mvvm-declarative' },
  { text: '4. Gestión de Estado', link: '/contenidos/capitulo-4-gestion-estado' },
  { text: '5. Arquitectura Limpia (Hexagonal)', link: '/contenidos/capitulo-5-clean-architecture-hexagonal' },
  { text: '6. Estructurales', link: '/contenidos/capitulo-6-estructurales-adapter-facade-proxy' },
  { text: '7. Microservicios', link: '/contenidos/capitulo-7-microservicios-bff' },
  { text: '8. De comunicación', link: '/contenidos/capitulo-8-comunicacion-api-eventos' },
  { text: '9. De acompañamiento', link: '/contenidos/capitulo-9-sidecar-ambassador' },
  { text: '10. De seguridad', link: '/contenidos/capitulo-10-resiliencia-seguridad' },
  { text: '11. Proyecto final', link: '/contenidos/capitulo-11-proyecto-final' },
]

const s5Sidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Patrones',
    collapsed: false,
    items: s5Items,
  },
]

// ── Sesión 6 · Lenguajes y herramientas de desarrollo
const s6Items: DefaultTheme.SidebarItem[] = [
  { text: 'Inicio', link: '/contenidos/' },
  { text: '1. La decisión', link: '/contenidos/capitulo-1-decision' },
  { text: '2. SGBD', link: '/contenidos/capitulo-2-sgbd' },
  { text: '3. Licencias', link: '/contenidos/capitulo-3-licencias' },
  { text: '4. Curvas de aprendizaje', link: '/contenidos/capitulo-4-curvas-aprendizaje' },
  { text: '5. Lenguajes de programación', link: '/contenidos/capitulo-5-lenguajes-programacion' },
  { text: '6. Herramientas de desarrollo', link: '/contenidos/capitulo-6-herramientas-desarrollo' },
  { text: '7. Agentes de IA', link: '/contenidos/capitulo-7-agentes-ia' },
  { text: '8. Matriz de decisión', link: '/contenidos/capitulo-8-matriz-decision' },
  { text: '9. Ejemplos', link: '/contenidos/capitulo-9-ejemplo' },
]

const s6Sidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Elección de herramientas',
    collapsed: false,
    items: s6Items,
  },
]


// ── Sesión 7 · Git
const s7Items: DefaultTheme.SidebarItem[] = [
  { text: 'Inicio', link: '/contenidos/' },
  { text: '1. Estrategias de ramificación', link: '/contenidos/capitulo-1-estrategias' },
  { text: '2. Estrategias de fusión', link: '/contenidos/capitulo-2-estrategias-fusion' },
  { text: '3. Pull Request', link: '/contenidos/capitulo-3-pr' },
  { text: '4. Conflictos', link: '/contenidos/capitulo-4-conflictos' },
  { text: '5. Reset', link: '/contenidos/capitulo-5-reset' },
  { text: '6. Stash', link: '/contenidos/capitulo-6-stash' },
  { text: '7. Consejos', link: '/contenidos/capitulo-7-consejos' },
]


const s7Sidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'Git. Control de versiones',
    collapsed: false,
    items: s7Items,
  },
]

// ── Sesión 8 · QA
const s8Items: DefaultTheme.SidebarItem[] = [
  { text: 'Inicio', link: '/contenidos/' },
  { text: '1. Calidad y QA. ', link: '/contenidos/capitulo-1-calidad-qa' },
  { text: '2. Pirámide de testing', link: '/contenidos/capitulo-2-piramide' },
  { text: '3. TDD & BDD', link: '/contenidos/capitulo-3-tdd-bdd' },
  { text: '4. QA con IA', link: '/contenidos/capitulo-4-qa-con-ia' },
  { text: '5. Plan de pruebas', link: '/contenidos/capitulo-5-plan-pruebas' },
  { text: '6. Automatización de pruebas', link: '/contenidos/capitulo-6-automatizacion' },
]


const s8Sidebar: DefaultTheme.SidebarItem[] = [
  {
    text: 'QA & Testing',
    collapsed: false,
    items: s8Items,
  },
]

// ============================================================================
// 2. REGISTRO DE UNIDADES
// ============================================================================
// Propiedades de cada unidad:
//   id        — Identificador único (debe coincidir con la clave del objeto)
//   code      — Prefijo de URL. Los links del navbar/sidebar se prefijarán
//               automáticamente con /<code>/
//   title     — Nombre corto (aparece en el desplegable del navbar)
//   fullTitle — Nombre completo (pestaña del navegador)
//   siteTitle — Nombre en el sidebar (puede usar </br> para saltos de línea)
//   icon      — Emoji decorativo
//   navbar    — Barra superior. El navbar global lo aporta `root`; en las
//               sesiones basta con el enlace a la guía. El desplegable de
//               sesiones se define abajo, en unitNavbars.
//   sidebar   — Ítems del panel lateral de esta unidad

export interface UnitConfig {
  id: string
  code: string
  title: string
  fullTitle: string
  siteTitle: string
  icon: string
  navbar: DefaultTheme.NavItem[]
  sidebar: DefaultTheme.SidebarItem[]
}

export const UNITS: Record<string, UnitConfig> = {

  // Guía didáctica (src/index.md) — sin sidebar de curso.
  // Con varias unidades registradas, sus títulos son los del sitio completo.
  root: {
    id: 'root',
    code: 'root',
    title: 'Proyecto Intermodular II',
    fullTitle: 'Proyecto intermodular II',
    siteTitle: 'Proyecto </br>intermodular II',
    icon: '🏠',
    navbar: [{ text: 'Guía Didáctica', link: '/' }],
    sidebar: []
  },

  S1: {
    id: 'S1',
    code: 's1',         // → archivos en src/s1/
    title: 'Sesión 1',
    fullTitle: 'Sesión 1 · Fundamentos del Project Management',
    siteTitle: 'Proyecto </br>intermodular II',
    icon: '📋',
    navbar: [{ text: 'Guía Didáctica', link: '/' }],
    sidebar: s1Sidebar
  },

  S2: {
    id: 'S2',
    code: 's2',         // → archivos en src/s2/
    title: 'Sesión 2',
    fullTitle: 'Sesión 2 · Metodologías Ágiles. Scrum',
    siteTitle: 'Proyecto </br>intermodular II',
    icon: '🏃',
    navbar: [{ text: 'Guía Didáctica', link: '/' }],
    sidebar: s2Sidebar
  },

  S3: {
    id: 'S3',
    code: 's3',         // → archivos en src/s3/
    title: 'Sesión 3',
    fullTitle: 'Sesión 3 · Requisitos',
    siteTitle: 'Proyecto </br>intermodular II',
    icon: '🏃',
    navbar: [{ text: 'Guía Didáctica', link: '/' }],
    sidebar: s3Sidebar
  },

  S4: {
    id: 'S4',
    code: 's4',         // → archivos en src/s3/
    title: 'Sesión 4',
    fullTitle: 'Sesión 4 · Diagramas',
    siteTitle: 'Proyecto </br>intermodular II',
    icon: '',
    navbar: [{ text: 'Guía Didáctica', link: '/' }],
    sidebar: s4Sidebar
  },

  S5: {
    id: 'S5',
    code: 's5',         // → archivos en src/s5/
    title: 'Sesión 5',
    fullTitle: 'Sesión 5 · Patrones de Diseño',
    siteTitle: 'Proyecto </br>intermodular II',
    icon: '',
    navbar: [{ text: 'Guía Didáctica', link: '/' }],
    sidebar: s5Sidebar
  },

  S6: {
    id: 'S6',
    code: 's6',         // → archivos en src/s6/
    title: 'Sesión 6',
    fullTitle: 'Sesión 6 · Elección de herramientas',
    siteTitle: 'Proyecto </br>intermodular II',
    icon: '',
    navbar: [{ text: 'Guía Didáctica', link: '/' }],
    sidebar: s6Sidebar
  },

  S7: {
    id: 'S7',
    code: 's7',         // → archivos en src/s7/
    title: 'Sesión 7',
    fullTitle: 'Sesión 7 · Git. Control de versiones',
    siteTitle: 'Proyecto </br>intermodular II',
    icon: '',
    navbar: [{ text: 'Guía Didáctica', link: '/' }],
    sidebar: s7Sidebar
  },

  S8: {
    id: 'S8',
    code: 's8',         // → archivos en src/s8/
    title: 'Sesión 8',
    fullTitle: 'Sesión 8 · QA & Testing',
    siteTitle: 'Proyecto </br>intermodular II',
    icon: '',
    navbar: [{ text: 'Guía Didáctica', link: '/' }],
    sidebar: s8Sidebar
  },

}

// ============================================================================
// FUNCIONES DE ACCESO — No modificar
// ============================================================================

export function getAllUnitsArray(): UnitConfig[] {
  return Object.values(UNITS)
}

export function getUnitByCode(code: string): UnitConfig | undefined {
  return UNITS[code]
}

// ── Navbar dinámico por unidad ───────────────────────────────────────────
// Desplegable «📚 Sesiones» que aparece en la barra superior solo cuando
// estás dentro de una sesión. Es acumulativo: dentro de la sesión N se
// listan la N y todas las anteriores, nunca las futuras.
//
// Al añadir la sesión 3: crear su entrada aquí copiando la lista de s2 y
// añadiendo la nueva línea al final.
const S1 = { text: 'S1 — Fundamentos del Project Management', link: '/s1/contenidos/' }
const S2 = { text: 'S2 — Metodologías Ágiles. Scrum', link: '/s2/contenidos/' }
const S3 = { text: 'S3 — Requisitos', link: '/s3/contenidos/' }
const S4 = { text: 'S4 — Diagramas', link: '/s4/contenidos/' }
const S5 = { text: 'S5 — Patrones de Diseño', link: '/s5/contenidos/' }
const S6 = { text: 'S6 — Lenguajes y herramientas de desarrollo', link: '/s6/contenidos/' }
const S7 = { text: 'S7 — Git. Control de versiones', link: '/s7/contenidos/' }
const S8 = { text: 'S8 — QA & Testing', link: '/s8/contenidos/' }

export const unitNavbars: Record<string, NavGroup[]> = {
  s1: [{ text: 'Sesiones', items: [S1] }],
  s2: [{ text: 'Sesiones', items: [S1, S2] }],
  s3: [{ text: 'Sesiones', items: [S1, S2, S3] }],
  s4: [{ text: 'Sesiones', items: [S1, S2, S3, S4] }],
  s5: [{ text: 'Sesiones', items: [S1, S2, S3, S4, S5] }],
  s6: [{ text: 'Sesiones', items: [S1, S2, S3, S4, S5, S6] }],
  s7: [{ text: 'Sesiones', items: [S1, S2, S3, S4, S5, S6, S7] }],
  s8: [{ text: 'Sesiones', items: [S1, S2, S3, S4, S5, S6, S7, S8] }],
}
