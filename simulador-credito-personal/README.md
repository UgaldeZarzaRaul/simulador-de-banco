# 💳 Simulador de Crédito Personal — Banamex & Santander

Proyecto académico para la materia **Desarrollo Web Integral** · 9° Cuatrimestre  
Tema: Control de Versiones y Modelado de Procesos Web

---

## 🚀 Demo en producción

Desplegado en Vercel: `https://simulador-credito-personal.vercel.app`

---

## 📋 Funcionalidades

- **Dos simuladores** independientes: Banamex y Santander
- Captura de: nombre, monto, tasa de interés anual y plazo
- Cálculo automático de:
  - Pago mensual variable (amortización constante)
  - Total a pagar
  - Total de intereses + IVA (16%)
  - CAT estimado (Costo Anual Total)
- **Tabla de amortización** completa con saldo insoluto período a período
- Botón **Cotizar** y botón **Limpiar**
- Diseño responsivo institucional

---

## 🧮 Modelo financiero

**Esquema:** Amortización constante (capital fijo)  
**Fórmula por período:**

```
Capital fijo      = Monto ÷ Plazo
Interés período   = Saldo insoluto × (Tasa anual ÷ 12)
IVA sobre interés = Interés período × 0.16
Pago mensual      = Capital fijo + Interés período + IVA
```

**Tasas de referencia:**

| Banco     | Tasa anual base | CAT promedio |
|-----------|----------------|--------------|
| Banamex   | 34%            | ~50.7%       |
| Santander | 29%            | ~44.2%       |

---

## 📁 Estructura del proyecto

```
simulador-credito-personal/
├── index.html    ← Estructura e inputs del simulador
├── styles.css    ← Diseño institucional responsivo
├── script.js     ← Lógica financiera de amortización
└── README.md     ← Este archivo
```

---

## 🔧 Control de versiones — Guía paso a paso

### Fase 1 · Inicialización del repositorio

```bash
# Crear directorio del proyecto
mkdir simulador-credito-personal
cd simulador-credito-personal

# Inicializar Git
git init

# Verificar estado limpio
git status
```

### Fase 2 · Commits por hito (Conventional Commits)

```bash
# Hito 1 — Estructura HTML
git add index.html
git commit -m "feat: estructura HTML simulador credito banamex-santander"

# Hito 2 — Estilos institucionales
git add styles.css
git commit -m "style: diseño responsivo estilo bancario dual"

# Hito 3 — Lógica financiera
git add script.js
git commit -m "feat: algoritmo amortizacion constante, saldos insolutos, IVA y CAT"

# Hito 4 — Exportar PDF
git add index.html styles.css script.js
git commit -m "feat: exportacion e impresion de tabla de amortizacion en PDF"

# Hito 5 — Documentación
git add README.md
git commit -m "docs: guia de proyecto, modelo financiero y comandos git"
```

### Fase 3 · Enlace al repositorio remoto

```bash
# Conectar con GitHub
git remote add origin https://github.com/USUARIO/simulador-credito-personal.git

# Renombrar rama a 'main'
git branch -M main

# Subir todo el historial
git push -u origin main
```

### Fase 4 · Despliegue en Vercel

1. Ir a [vercel.com](https://vercel.com) e iniciar sesión con GitHub
2. Clic en **Add New → Project**
3. Importar el repositorio `simulador-credito-personal`
4. Framework Preset: **Other** (proyecto estático)
5. Clic en **Deploy**

En ~30 segundos Vercel genera la URL pública.

---

## 📜 Historial de commits

```
feat: algoritmo amortizacion constante, saldos insolutos, IVA y CAT
style: diseño responsivo estilo bancario dual
feat: estructura HTML simulador credito banamex-santander
init: inicializacion repositorio simulador-credito-personal
```

---

*Los datos financieros son ilustrativos con fines educativos.*
