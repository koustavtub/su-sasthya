# Design System Guidelines (Tailwind CSS)

This document outlines the color palette, typography contrast rules, and alert states for our application. Everything here is mapped directly to Tailwind CSS utility classes to ensure a consistent, modern, and accessible user experience.

---

## 1. Core Color Palette

We use a modern, desaturated neutral palette to give the UI a clean, premium feel. The primary accent is a vibrant indigo, complemented by a sleek violet secondary accent.

### Light Mode vs. Dark Mode Mapping

| Element | Light Mode | Dark Mode | Description |
| --- | --- | --- | --- |
| **Canvas Background** | `bg-zinc-50` | `bg-zinc-950` | The main application background. |
| **Surface (Cards/Nav)** | `bg-white` | `bg-zinc-900` | Elevated components, sidebars, and cards. |
| **Borders/Dividers** | `border-zinc-200` | `border-zinc-800` | Subtle lines separating content blocks. |
| **Primary Accent** | `bg-indigo-600` | `bg-indigo-500` | Main buttons, active states, and highlights. |
| **Secondary Accent** | `bg-violet-600` | `bg-violet-500` | Secondary actions and feature callouts. |

---

## 2. Typography & Legibility

To maintain strict WCAG AA legibility, text contrast must remain high. Avoid pure black (`#000000`) on pure white to reduce eye strain, and use softened whites in dark mode.

### Text Contrast Hierarchy

* **Primary Text (Headings & Body):**
* **Light Mode:** `text-zinc-900`
* **Dark Mode:** `text-zinc-50`


* **Secondary Text (Subtitles & Captions):**
* **Light Mode:** `text-zinc-600`
* **Dark Mode:** `text-zinc-400`


* **Muted Text (Disabled & Placeholders):**
* **Light Mode:** `text-zinc-400`
* **Dark Mode:** `text-zinc-500`



> **Legibility Rule:** When placing text on a Primary Accent background (e.g., a filled button), always use `text-white` for both light and dark modes to guarantee a high contrast ratio.

---

## 3. Semantic Alert States

Alerts use distinct color tokens to convey meaning instantly. Each alert utilizes a soft background, a prominent border, and highly legible text.

### Alert Classes Reference

| State | Tailwind Composition (Light Mode) | Tailwind Composition (Dark Mode) |
| --- | --- | --- |
| **Success** | `bg-emerald-50 border-emerald-200 text-emerald-900` | `bg-emerald-950/30 border-emerald-800 text-emerald-400` |
| **Info** | `bg-sky-50 border-sky-200 text-sky-900` | `bg-sky-950/30 border-sky-800 text-sky-400` |
| **Warning** | `bg-amber-50 border-amber-200 text-amber-900` | `bg-amber-950/30 border-amber-800 text-amber-400` |
| **Error** | `bg-rose-50 border-rose-200 text-rose-900` | `bg-rose-950/30 border-rose-800 text-rose-400` |

---

## 4. Implementation Example (HTML snippet)

Here is how to implement a standard card component with dark mode support and an embedded alert state using the tokens above:

```html
<!-- Main Surface Card -->
<div class="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 shadow-sm">
  
  <!-- Typography -->
  <h3 class="text-zinc-900 dark:text-zinc-50 text-xl font-semibold mb-2">
    Account Security
  </h3>
  <p class="text-zinc-600 dark:text-zinc-400 text-sm mb-6">
    Manage your security settings and multi-factor authentication preferences.
  </p>

  <!-- Warning Alert Component -->
  <div class="flex items-start gap-3 p-4 rounded-lg border bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-400 text-sm mb-6">
    <span class="font-semibold">Attention:</span>
    <span>You haven't backed up your recovery keys yet. Please secure them immediately.</span>
  </div>

  <!-- Primary Action Button -->
  <button class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white font-medium rounded-lg text-sm transition-colors">
    Enable 2FA
  </button>
</div>

```