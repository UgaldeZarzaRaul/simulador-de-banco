/**
 * SimulaCredit MX — Lógica Financiera
 * =====================================================
 * Algoritmo: Amortización constante (capital fijo)
 * Interés:   Tasa ordinaria mensual sobre saldo insoluto
 * IVA:       16% aplicado sobre los intereses generados
 * CAT:       Costo Anual Total estimado (incluye IVA)
 * =====================================================
 * Autor: Proyecto Académico · Desarrollo Web Integral
 * Control de versiones: Git (conventional commits)
 */

"use strict";

// ─── Utilidades ───────────────────────────────────────
function formatMXN(valor) {
  return valor.toLocaleString('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

/**
 * Calcula el CAT (Costo Anual Total) estimado.
 * Fórmula simplificada: capitaliza la tasa mensual a 12 meses,
 * aplica el factor del IVA y un ajuste por comisiones implícitas.
 * @param {number} tasaAnual - Tasa anual en decimal (ej. 0.34)
 * @returns {string} CAT en formato porcentual
 */
function calcularCAT(tasaAnual) {
  const tm = tasaAnual / 12;
  const catAnual = (Math.pow(1 + tm, 12) - 1) * 1.16 * 100 * 1.065;
  return catAnual.toFixed(1) + '%';
}

// ─── Motor de Amortización ────────────────────────────
/**
 * Genera la tabla de amortización con capital constante.
 * @param {number} monto   - Capital inicial del crédito
 * @param {number} tasa    - Tasa anual en decimal
 * @param {number} plazo   - Número de mensualidades
 * @returns {Array}        - Arreglo de objetos por período
 */
function generarTabla(monto, tasa, plazo) {
  const IVA_TASA = 0.16;
  const tasaMensual = tasa / 12;
  const capitalFijo = monto / plazo;

  let saldoInsoluto = monto;
  const periodos = [];

  for (let periodo = 1; periodo <= plazo; periodo++) {
    const interesPeriodo = saldoInsoluto * tasaMensual;
    const ivaSobreInteres = interesPeriodo * IVA_TASA;
    const pagoTotal = capitalFijo + interesPeriodo + ivaSobreInteres;
    const saldoAnterior = saldoInsoluto;

    saldoInsoluto = Math.max(0, saldoInsoluto - capitalFijo);

    periodos.push({
      periodo,
      capitalFijo,
      interesPeriodo,
      ivaSobreInteres,
      pagoTotal,
      saldoAnterior,
      saldoFinal: saldoInsoluto
    });
  }

  return periodos;
}

// ─── Renderizado HTML de la Tabla ────────────────────
function renderTabla(periodos, prefijo) {
  const totalCapital = periodos.reduce((s, r) => s + r.capitalFijo, 0);
  const totalInteres = periodos.reduce((s, r) => s + r.interesPeriodo, 0);
  const totalIVA = periodos.reduce((s, r) => s + r.ivaSobreInteres, 0);
  const totalPagos = periodos.reduce((s, r) => s + r.pagoTotal, 0);

  let filas = '';
  periodos.forEach(r => {
    filas += `
      <tr>
        <td>${r.periodo}</td>
        <td>${formatMXN(r.capitalFijo)}</td>
        <td>${formatMXN(r.interesPeriodo)}</td>
        <td>${formatMXN(r.ivaSobreInteres)}</td>
        <td class="td-pago">${formatMXN(r.pagoTotal)}</td>
        <td>${formatMXN(r.saldoAnterior)}</td>
        <td>${formatMXN(r.saldoFinal)}</td>
      </tr>`;
  });

  return `
    <div class="tabla-container">
      <p class="tabla-title">Tabla de amortización mensual · ${periodos.length} períodos</p>
      <div class="tabla-scroll">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Capital</th>
              <th>Interés</th>
              <th>IVA (16%)</th>
              <th>Pago mensual</th>
              <th>Saldo inicial</th>
              <th>Saldo final</th>
            </tr>
          </thead>
          <tbody>${filas}</tbody>
          <tfoot>
            <tr>
              <td class="total-label">Totales</td>
              <td>${formatMXN(totalCapital)}</td>
              <td>${formatMXN(totalInteres)}</td>
              <td>${formatMXN(totalIVA)}</td>
              <td>${formatMXN(totalPagos)}</td>
              <td>—</td>
              <td>$0.00</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>`;
}

// ─── Comisiones por apertura por banco ───────────────
// Banamex: 3% sobre monto aprobado (+ IVA 16%)
// Santander: 2.5% sobre monto aprobado (+ IVA 16%)
const COMISION = { b: 0.03, s: 0.025 };

// ─── Función Principal: Cotizar ───────────────────────
function cotizar(prefijo) {
  const monto = parseFloat(document.getElementById(prefijo + '-monto').value);
  const tasaAnual = parseFloat(document.getElementById(prefijo + '-tasa').value) / 100;
  const plazo = parseInt(document.getElementById(prefijo + '-plazo').value);

  if (!monto || monto <= 0 || !tasaAnual || tasaAnual <= 0 || !plazo) {
    alert('⚠️ Ingresa un monto y tasa de interés válidos para continuar.');
    return;
  }

  // ── Comisión por apertura (con IVA) ──
  const pctComision = COMISION[prefijo];
  const comisionNeta = monto * pctComision;
  const comisionIVA  = comisionNeta * 0.16;
  const comisionTotal = comisionNeta + comisionIVA;

  // ── Total a financiar = monto aprobado + comisión total ──
  const totalFinanciar = monto + comisionTotal;

  // ── Amortización sobre el monto aprobado (sin financiar comisión en capital) ──
  const tabla = generarTabla(monto, tasaAnual, plazo);

  const primerPago = tabla[0].pagoTotal;
  const totalPagos = tabla.reduce((s, r) => s + r.pagoTotal, 0);
  const totalInteresesIVA = tabla.reduce((s, r) => s + r.interesPeriodo + r.ivaSobreInteres, 0);
  const cat = calcularCAT(tasaAnual);

  // ── Actualizar tarjetas ──
  document.getElementById(prefijo + '-m0').textContent  = formatMXN(monto);
  document.getElementById(prefijo + '-mc').textContent  = formatMXN(comisionTotal);
  document.getElementById(prefijo + '-mc-pct').textContent =
    `${(pctComision * 100).toFixed(1)}% + IVA sobre monto aprobado`;
  document.getElementById(prefijo + '-mtf').textContent = formatMXN(totalFinanciar);
  document.getElementById(prefijo + '-m1').textContent  = formatMXN(primerPago);
  document.getElementById(prefijo + '-m2').textContent  = formatMXN(totalPagos);
  document.getElementById(prefijo + '-m3').textContent  = formatMXN(totalInteresesIVA);
  document.getElementById(prefijo + '-m4').textContent  = cat;
  document.getElementById(prefijo + '-metrics').classList.remove('hidden');

  // ── Guardar datos en el DOM para que el PDF los lea ──
  document.getElementById(prefijo + '-metrics').dataset.comisionTotal  = comisionTotal;
  document.getElementById(prefijo + '-metrics').dataset.comisionPct    = (pctComision * 100).toFixed(1);
  document.getElementById(prefijo + '-metrics').dataset.totalFinanciar = totalFinanciar;
  document.getElementById(prefijo + '-metrics').dataset.monto          = monto;

  // ── Renderizar tabla ──
  document.getElementById(prefijo + '-tabla-wrap').innerHTML = renderTabla(tabla, prefijo);

  // ── Habilitar botón PDF ──
  document.getElementById(prefijo + '-btn-pdf').disabled = false;
}

// ─── Función: Imprimir PDF ───────────────────────────
function imprimirPDF(prefijo) {
  const banco  = prefijo === 'b' ? 'Banamex' : 'Santander';
  const nombre = document.getElementById(prefijo + '-nombre').value || 'Sin nombre';
  const tasa   = document.getElementById(prefijo + '-tasa').value;
  const plazo  = document.getElementById(prefijo + '-plazo').value;

  const metricsEl = document.getElementById(prefijo + '-metrics');
  const montoAprobado  = parseFloat(metricsEl.dataset.monto);
  const comisionTotal  = parseFloat(metricsEl.dataset.comisionTotal);
  const comisionPct    = metricsEl.dataset.comisionPct;
  const totalFinanciar = parseFloat(metricsEl.dataset.totalFinanciar);

  const m1 = document.getElementById(prefijo + '-m1').textContent;
  const m2 = document.getElementById(prefijo + '-m2').textContent;
  const m3 = document.getElementById(prefijo + '-m3').textContent;
  const m4 = document.getElementById(prefijo + '-m4').textContent;

  const tablaHTML = document.getElementById(prefijo + '-tabla-wrap').querySelector('table');
  if (!tablaHTML) return;

  const color = prefijo === 'b' ? '#E30613' : '#EC0000';
  const fecha = new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });

  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Cotización Crédito ${banco} — ${nombre}</title>
  <style>
    @page { size: A4; margin: 18mm 15mm; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', Arial, sans-serif; font-size: 11px; color: #1a202c; }

    .header { display: flex; justify-content: space-between; align-items: flex-start;
      border-bottom: 3px solid ${color}; padding-bottom: 12px; margin-bottom: 16px; }
    .header-brand { font-size: 20px; font-weight: 800; color: ${color}; }
    .header-sub { font-size: 11px; color: #718096; margin-top: 3px; }
    .header-meta { text-align: right; font-size: 10px; color: #718096; line-height: 1.6; }

    .section-title { font-size: 10px; font-weight: 700; color: #718096; text-transform: uppercase;
      letter-spacing: 0.06em; margin: 14px 0 8px; border-bottom: 1px solid #e2e6ed; padding-bottom: 5px; }

    /* Fila de 3 tarjetas: aprobado / comisión / total financiar */
    .cards-top { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 10px; }
    /* Fila de 4 tarjetas: primer pago / total / intereses / CAT */
    .cards-bot { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; }

    .info-box { background: #f8f9fc; border: 1px solid #e2e6ed; border-radius: 6px; padding: 10px 12px; }
    .info-box.highlight { background: #fff7ed; border-color: #fbd38d; }
    .info-label { font-size: 9px; font-weight: 700; color: #718096; text-transform: uppercase;
      letter-spacing: 0.05em; margin-bottom: 4px; }
    .info-val { font-size: 16px; font-weight: 800; color: #1a202c; }
    .info-val.blue  { color: #185FA5; }
    .info-val.orange{ color: #854F0B; }
    .info-val.red   { color: ${color}; }
    .info-val.green { color: #1D9E75; }
    .info-sub { font-size: 9px; color: #718096; margin-top: 3px; }

    .divider-line { border: none; border-top: 1px dashed #e2e6ed; margin: 4px 0 14px; }

    .params { display: flex; flex-wrap: wrap; gap: 16px; background: #fff3f3;
      border: 1px solid #fcc; border-radius: 6px; padding: 9px 14px; margin-bottom: 14px; font-size: 10px; }
    .params span { font-weight: 700; color: ${color}; }

    .tabla-title { font-size: 12px; font-weight: 700; color: #1a202c;
      margin-bottom: 8px; padding-bottom: 6px; border-bottom: 1px solid #e2e6ed; }
    table { width: 100%; border-collapse: collapse; font-size: 10px; }
    thead th { background: ${color}; color: white; padding: 7px 8px; text-align: right;
      font-weight: 700; font-size: 9px; letter-spacing: 0.03em; }
    thead th:first-child { text-align: center; }
    tbody td { padding: 5px 8px; text-align: right; border-bottom: 1px solid #edf0f5; }
    tbody td:first-child { text-align: center; color: #718096; font-weight: 700; }
    tbody tr:nth-child(even) { background: #fafbfe; }
    .td-pago { font-weight: 800; color: #1a202c; }
    tfoot td { padding: 7px 8px; text-align: right; background: #f0f4fa;
      font-weight: 800; border-top: 2px solid ${color}; }
    tfoot td:first-child { text-align: center; color: #718096; }

    .footer { margin-top: 18px; padding-top: 10px; border-top: 1px solid #e2e6ed;
      font-size: 9px; color: #a0aec0; text-align: center; line-height: 1.6; }
  </style>
</head>
<body>

  <div class="header">
    <div>
      <div class="header-brand">💳 Crédito Personal ${banco}</div>
      <div class="header-sub">Simulador de Amortización Constante · SimulaCredit MX</div>
    </div>
    <div class="header-meta">
      Solicitante: <strong>${nombre}</strong><br>
      Fecha de cotización: ${fecha}<br>
      Documento informativo · No es contrato
    </div>
  </div>

  <div class="params">
    <div>Tasa anual ordinaria: <span>${tasa}%</span></div>
    <div>Plazo: <span>${plazo} meses</span></div>
    <div>IVA sobre intereses: <span>16%</span></div>
    <div>Comisión por apertura: <span>${comisionPct}% + IVA</span></div>
  </div>

  <div class="section-title">Desglose del crédito</div>
  <div class="cards-top">
    <div class="info-box">
      <div class="info-label">Monto aprobado</div>
      <div class="info-val blue">${formatMXN(montoAprobado)}</div>
      <div class="info-sub">Capital solicitado y autorizado</div>
    </div>
    <div class="info-box highlight">
      <div class="info-label">Comisión por apertura</div>
      <div class="info-val orange">${formatMXN(comisionTotal)}</div>
      <div class="info-sub">${comisionPct}% s/monto + IVA 16%</div>
    </div>
    <div class="info-box highlight">
      <div class="info-label">Total a financiar</div>
      <div class="info-val orange">${formatMXN(totalFinanciar)}</div>
      <div class="info-sub">Monto aprobado + comisión</div>
    </div>
  </div>

  <div class="section-title">Resumen de pagos</div>
  <div class="cards-bot">
    <div class="info-box">
      <div class="info-label">Primer pago</div>
      <div class="info-val">${m1}</div>
    </div>
    <div class="info-box">
      <div class="info-label">Total a pagar</div>
      <div class="info-val red">${m2}</div>
    </div>
    <div class="info-box">
      <div class="info-label">Intereses + IVA</div>
      <div class="info-val">${m3}</div>
    </div>
    <div class="info-box">
      <div class="info-label">CAT estimado</div>
      <div class="info-val green">${m4}</div>
    </div>
  </div>

  <div class="tabla-title">Tabla de amortización mensual · ${plazo} períodos</div>
  ${tablaHTML.outerHTML}

  <div class="footer">
    Los valores presentados son ilustrativos con fines educativos y no constituyen una oferta crediticia formal.<br>
    Proyecto académico · Desarrollo Web Integral · 9° Cuatrimestre · SimulaCredit MX
  </div>
</body>
</html>`);

  win.document.close();
  win.focus();
  setTimeout(() => { win.print(); }, 400);
}

// ─── Función: Limpiar ────────────────────────────────
function limpiar(prefijo) {
  // Defaults por banco
  const defaults = {
    b: { monto: 150000, tasa: 34, plazo: '48' },
    s: { monto: 150000, tasa: 29, plazo: '36' }
  };

  const d = defaults[prefijo];
  document.getElementById(prefijo + '-nombre').value = '';
  document.getElementById(prefijo + '-monto').value = d.monto;
  document.getElementById(prefijo + '-tasa').value = d.tasa;
  document.getElementById(prefijo + '-plazo').value = d.plazo;

  document.getElementById(prefijo + '-metrics').classList.add('hidden');
  ['m0', 'mc', 'mc-pct', 'mtf', 'm1', 'm2', 'm3', 'm4'].forEach(m => {
    const el = document.getElementById(prefijo + '-' + m);
    if (el) el.textContent = '—';
  });

  document.getElementById(prefijo + '-tabla-wrap').innerHTML =
    '<div class="tabla-placeholder"><p>Ingresa los datos y presiona <strong>Cotizar</strong> para ver la tabla de amortización mensual</p></div>';

  // Deshabilitar botón PDF
  document.getElementById(prefijo + '-btn-pdf').disabled = true;
}

// ─── Función: Cambiar Tab ────────────────────────────
function switchTab(banco, boton) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.bank-panel').forEach(p => p.classList.remove('active'));
  boton.classList.add('active');
  document.getElementById('panel-' + banco).classList.add('active');
}
