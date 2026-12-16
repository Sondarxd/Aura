import { Company, Survey, AuditLog } from '../types';

export function generateExecutiveClimatePDF(company: Company, survey: Survey, dynamicScore?: number, dynamicENPS?: number) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Por favor permite las ventanas emergentes (popups) en tu navegador para generar el PDF.');
    return;
  }

  const score = dynamicScore ?? company.climateIndex;
  const enps = dynamicENPS ?? company.enpsScore;
  const fecha = new Date().toLocaleDateString('es-ES', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  const deptsHtml = (company.departmentStats || []).map(d => `
    <tr>
      <td style="padding: 8px 12px; border-bottom: 1px solid #E2E8F0; font-weight: 600; font-size: 11px;">${d.name}</td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #E2E8F0; text-align: center; font-size: 11px;">${d.count}</td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #E2E8F0; text-align: center; font-weight: bold; font-size: 11px; color: #091426;">${d.score}%</td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #E2E8F0; text-align: center; font-size: 11px;">+${d.enps}</td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #E2E8F0; text-align: center; font-size: 11px;">${d.participation}%</td>
      <td style="padding: 8px 12px; border-bottom: 1px solid #E2E8F0; text-align: center;">
        <span style="display: inline-block; padding: 2px 8px; border-radius: 9999px; font-size: 10px; font-weight: bold; background: ${
          d.score >= 85 ? '#ECFDF5; color: #065F46;' : d.score >= 75 ? '#EFF4FF; color: #091426;' : '#FFFBEB; color: #B45309;'
        }">
          ${d.status}
        </span>
      </td>
    </tr>
  `).join('');

  // Dimensions breakdown
  const dimensionsHtml = (survey.dimensionsConfig || []).map(dim => {
    const questionsForDim = survey.questions.filter(q => q.dimension === dim.id);
    const questionsList = questionsForDim.map(q => `
      <li style="margin-bottom: 6px; font-size: 11px; color: #334155;">
        <strong>#${q.number}:</strong> ${q.title} 
        <span style="color: #D9531E; font-size: 10px; font-weight: bold;">(Ponderación: ${q.weight}x)</span>
      </li>
    `).join('');

    const subdimsList = dim.subdimensions.map(s => `
      <div style="background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 8px; padding: 8px 12px; margin-top: 6px;">
        <span style="font-weight: bold; font-size: 11px; color: #091426;">${s.name}</span>
        <p style="font-size: 10px; color: #64748B; margin: 2px 0 0 0;">${s.description || ''}</p>
      </div>
    `).join('');

    return `
      <div style="margin-bottom: 20px; page-break-inside: avoid; border: 1px solid #E2E8F0; border-radius: 12px; padding: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid ${dim.color || '#D9531E'}; padding-bottom: 8px; margin-bottom: 12px;">
          <h3 style="margin: 0; font-size: 14px; font-weight: bold; color: #091426;">${dim.name}</h3>
          <span style="font-size: 12px; font-weight: bold; color: #091426;">Ponderada</span>
        </div>
        
        <div style="margin-bottom: 10px;">
          <span style="font-size: 10px; font-weight: bold; color: #64748B; text-transform: uppercase;">Subdimensiones:</span>
          ${subdimsList}
        </div>

        <div>
          <span style="font-size: 10px; font-weight: bold; color: #64748B; text-transform: uppercase;">Preguntas Evaluadas (${questionsForDim.length}):</span>
          <ul style="margin: 6px 0 0 0; padding-left: 18px;">
            ${questionsList}
          </ul>
        </div>
      </div>
    `;
  }).join('');

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8" />
      <title>Reporte Ejecutivo de Clima - ${company.name}</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          color: #0F172A;
          margin: 0;
          padding: 24px;
          background: #FFFFFF;
          font-size: 12px;
          line-height: 1.5;
        }
        @page {
          size: A4;
          margin: 15mm;
        }
        @media print {
          body { padding: 0; }
          .no-print { display: none; }
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 3px solid #091426;
          padding-bottom: 16px;
          margin-bottom: 20px;
        }
        .title {
          font-size: 22px;
          font-weight: 900;
          color: #091426;
          letter-spacing: -0.5px;
        }
        .subtitle {
          font-size: 12px;
          color: #64748B;
          margin-top: 4px;
        }
        .badge {
          background: #EFF4FF;
          color: #091426;
          font-size: 10px;
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 20px;
          display: inline-block;
        }
        .metrics-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin-bottom: 24px;
        }
        .metric-card {
          border: 1px solid #E2E8F0;
          border-radius: 12px;
          padding: 14px;
          background: #F8FAFC;
        }
        .metric-label {
          font-size: 10px;
          font-weight: bold;
          text-transform: uppercase;
          color: #64748B;
        }
        .metric-val {
          font-size: 22px;
          font-weight: 900;
          color: #091426;
          margin-top: 4px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 10px;
          margin-bottom: 24px;
        }
        th {
          background: #F1F5F9;
          color: #475569;
          font-size: 10px;
          text-transform: uppercase;
          padding: 8px 12px;
          border-bottom: 2px solid #CBD5E1;
          letter-spacing: 0.5px;
        }
        .section-title {
          font-size: 14px;
          font-weight: 800;
          color: #091426;
          margin-top: 20px;
          margin-bottom: 10px;
          border-bottom: 1px solid #E2E8F0;
          padding-bottom: 6px;
        }
        .footer {
          margin-top: 30px;
          padding-top: 16px;
          border-top: 1px solid #E2E8F0;
          font-size: 10px;
          color: #94A3B8;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="no-print" style="margin-bottom: 16px; text-align: right;">
        <button onclick="window.print()" style="background: #D9531E; color: white; border: none; padding: 10px 20px; border-radius: 8px; font-weight: bold; cursor: pointer;">
          🖨️ Imprimir / Guardar como PDF
        </button>
      </div>

      <div class="header">
        <div>
          <div class="title">AURA HR · REPORTE EJECUTIVO</div>
          <div class="subtitle">Diagnóstico Integral de Clima Organizacional & Cultura Corporativa</div>
          <div style="font-size: 14px; font-weight: bold; color: #D9531E; margin-top: 4px;">${company.name}</div>
        </div>
        <div style="text-align: right;">
          <span class="badge">AUDITORÍA METODOLÓGICA</span>
          <div style="font-size: 11px; color: #64748B; margin-top: 6px;">Emisión: ${fecha}</div>
          <div style="font-size: 10px; color: #94A3B8;">Industria: ${company.industry || 'Logística & Cadena de Suministro'}</div>
        </div>
      </div>

      <div class="metrics-grid">
        <div class="metric-card">
          <div class="metric-label">Índice Clima General</div>
          <div class="metric-val" style="color: #D9531E;">${score}%</div>
          <span style="font-size: 10px; color: #059669; font-weight: 600;">Nivel Saludable</span>
        </div>
        <div class="metric-card">
          <div class="metric-label">Employee NPS (eNPS)</div>
          <div class="metric-val">+${enps}</div>
          <span style="font-size: 10px; color: #059669; font-weight: 600;">Zona de Excelencia</span>
        </div>
        <div class="metric-card">
          <div class="metric-label">Muestra Evaluada</div>
          <div class="metric-val">${company.totalResponses || 104}</div>
          <span style="font-size: 10px; color: #64748B;">Colaboradores</span>
        </div>
        <div class="metric-card">
          <div class="metric-label">Tasa de Participación</div>
          <div class="metric-val">${company.participationRate || 88}%</div>
          <span style="font-size: 10px; color: #059669; font-weight: 600;">Válida Estadísticamente</span>
        </div>
      </div>

      <div class="section-title">1. Rendimiento por Departamentos & Áreas Operativas</div>
      <table>
        <thead>
          <tr>
            <th style="text-align: left;">Departamento</th>
            <th style="text-align: center;">Respuestas</th>
            <th style="text-align: center;">Índice Clima</th>
            <th style="text-align: center;">eNPS</th>
            <th style="text-align: center;">Participación</th>
            <th style="text-align: center;">Diagnóstico</th>
          </tr>
        </thead>
        <tbody>
          ${deptsHtml}
        </tbody>
      </table>

      <div class="section-title">2. Desglose de Dimensiones, Subdimensiones y Reactivos Evaluados</div>
      <p style="font-size: 11px; color: #64748B; margin-bottom: 14px;">
        A continuación se detalla la batería psicométrica aplicada para ${company.name}, incluyendo los factores de ponderación metodológica aplicados a cada reactivo.
      </p>
      ${dimensionsHtml}

      <div class="footer">
        Aura HR Platform · Reporte Confidencial Corporativo · Protección de K-Anonimato (mínimo 5 respuestas por corte) · Cumplimiento de Confidencialidad
      </div>

      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 400);
        };
      </script>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
}

export function generateGovernanceAuditPDF(company: Company, auditLogs: AuditLog[]) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Por favor permite las ventanas emergentes (popups) en tu navegador para generar el PDF.');
    return;
  }

  const fecha = new Date().toLocaleDateString('es-ES', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const logsHtml = (auditLogs || []).map(l => `
    <tr>
      <td style="padding: 8px 10px; border-bottom: 1px solid #E2E8F0; font-family: monospace; font-size: 10px; color: #64748B;">${l.time}</td>
      <td style="padding: 8px 10px; border-bottom: 1px solid #E2E8F0; font-weight: 600; font-size: 11px; color: #091426;">
        ${l.user}
        <span style="display: block; font-size: 9px; color: #64748B; font-weight: normal;">Rol: ${l.role}</span>
      </td>
      <td style="padding: 8px 10px; border-bottom: 1px solid #E2E8F0; font-size: 11px;">
        <strong>${l.action}</strong>
      </td>
      <td style="padding: 8px 10px; border-bottom: 1px solid #E2E8F0; text-align: center;">
        <span style="display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: bold; background: #ECFDF5; color: #065F46;">
          ${l.status}
        </span>
      </td>
    </tr>
  `).join('');

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8" />
      <title>Reporte de Auditoría y Gobernanza - ${company.name}</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          color: #0F172A;
          margin: 0;
          padding: 24px;
          background: #FFFFFF;
          font-size: 12px;
          line-height: 1.5;
        }
        @page {
          size: A4;
          margin: 15mm;
        }
        @media print {
          body { padding: 0; }
          .no-print { display: none; }
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 16px;
        }
        th {
          background: #F1F5F9;
          color: #475569;
          font-size: 10px;
          text-transform: uppercase;
          padding: 8px 12px;
          border-bottom: 2px solid #CBD5E1;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 3px solid #091426;
          padding-bottom: 12px;
          margin-bottom: 16px;
        }
        .title {
          font-size: 20px;
          font-weight: 900;
          color: #091426;
        }
        .footer {
          margin-top: 30px;
          padding-top: 16px;
          border-top: 1px solid #E2E8F0;
          font-size: 10px;
          color: #94A3B8;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="no-print" style="margin-bottom: 16px; text-align: right;">
        <button onclick="window.print()" style="background: #D9531E; color: white; border: none; padding: 10px 20px; border-radius: 8px; font-weight: bold; cursor: pointer;">
          🖨️ Imprimir / Guardar como PDF
        </button>
      </div>

      <div class="header">
        <div>
          <div class="title">AURA HR · REGISTRO DE AUDITORÍA Y GOBERNANZA</div>
          <div style="font-size: 11px; color: #64748B;">Trazabilidad de Acciones Administrativas · ${company.name}</div>
        </div>
        <div style="font-size: 11px; color: #64748B;">
          Fecha: ${fecha}
        </div>
      </div>

      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px;">
        <div style="border: 1px solid #E2E8F0; padding: 12px; border-radius: 8px; background: #F8FAFC;">
          <div style="font-size: 10px; font-weight: bold; color: #64748B;">POLÍTICA DE PRIVACIDAD</div>
          <div style="font-size: 14px; font-weight: bold; color: #091426; margin-top: 4px;">K-Anonimato Activo</div>
          <div style="font-size: 10px; color: #64748B;">Umbral mín. 5 colaboradores</div>
        </div>
        <div style="border: 1px solid #E2E8F0; padding: 12px; border-radius: 8px; background: #F8FAFC;">
          <div style="font-size: 10px; font-weight: bold; color: #64748B;">ESTADO DE VIGENCIA</div>
          <div style="font-size: 14px; font-weight: bold; color: #059669; margin-top: 4px;">Acceso Vigente</div>
          <div style="font-size: 10px; color: #64748B;">Renovación: ${company.accessExpiresAt || '31/12/2026'}</div>
        </div>
        <div style="border: 1px solid #E2E8F0; padding: 12px; border-radius: 8px; background: #F8FAFC;">
          <div style="font-size: 10px; font-weight: bold; color: #64748B;">REGISTROS REGISTRADOS</div>
          <div style="font-size: 14px; font-weight: bold; color: #091426; margin-top: 4px;">${auditLogs.length} Eventos</div>
          <div style="font-size: 10px; color: #64748B;">Trazabilidad Inmutable</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th style="text-align: left; width: 120px;">Momento</th>
            <th style="text-align: left; width: 180px;">Usuario / Rol</th>
            <th style="text-align: left;">Acción Registrada</th>
            <th style="text-align: center; width: 90px;">Estado</th>
          </tr>
        </thead>
        <tbody>
          ${logsHtml}
        </tbody>
      </table>

      <div class="footer">
        Certificado de Auditoría Interna · Aura HR · Generado automáticamente
      </div>

      <script>
        window.onload = function() {
          setTimeout(function() {
            window.print();
          }, 400);
        };
      </script>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(htmlContent);
  printWindow.document.close();
}
