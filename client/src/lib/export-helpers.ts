/**
 * Helpers para exportación de contenido
 */

export function exportToText(content: any, filename: string) {
  const text = typeof content === 'string' ? content : JSON.stringify(content, null, 2);
  const element = document.createElement("a");
  element.setAttribute("href", "data:text/plain;charset=utf-8," + encodeURIComponent(text));
  element.setAttribute("download", `${filename}.txt`);
  element.style.display = "none";
  document.body.appendChild(element);
  element.click();
  document.body.removeChild(element);
}

/**
 * Genera un PDF básico usando la API de impresión del navegador
 * Esta es la forma más robusta sin añadir dependencias pesadas como jsPDF
 */
export function exportToPDF(title: string, content: any) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const formattedContent = formatContentForPrint(content);

  printWindow.document.write(`
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: sans-serif; padding: 40px; color: #333; line-height: 1.6; }
          h1 { color: #1a365d; border-bottom: 2px solid #1a365d; padding-bottom: 10px; }
          h2 { color: #2c5282; margin-top: 30px; }
          pre { background: #f7fafc; padding: 15px; border-radius: 5px; white-space: pre-wrap; font-family: monospace; }
          .card { border: 1px solid #e2e8f0; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
          .footer { margin-top: 50px; font-size: 12px; color: #718096; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 20px; }
          @media print {
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="background: #ebf8ff; padding: 10px; margin-bottom: 20px; text-align: center; border-radius: 5px;">
          <button onclick="window.print();window.close();" style="padding: 8px 16px; background: #3182ce; color: white; border: none; border-radius: 4px; cursor: pointer;">
            Confirmar Generación de PDF
          </button>
        </div>
        <h1>Mindful30: Plan Estratégico</h1>
        <p><strong>Segmento:</strong> ${title}</p>
        <p><strong>Fecha:</strong> ${new Date().toLocaleDateString()}</p>
        
        <div class="content">
          ${formattedContent}
        </div>
        
        <div class="footer">
          Generado por Mindful30 Marketing Agent Network &copy; ${new Date().getFullYear()}
        </div>
      </body>
    </html>
  `);
  printWindow.document.close();
}

function formatContentForPrint(content: any): string {
  if (typeof content === 'string') return `<pre>${content}</pre>`;
  
  // Si es un objeto complejo (Plan Estratégico)
  if (content.valueProposition) {
    return `
      <h2>Propuesta de Valor</h2>
      <p>${content.valueProposition}</p>
      
      <h2>Mensajes Clave</h2>
      <ul>${content.keyMessages?.map((m: string) => `<li>${m}</li>`).join('')}</ul>
      
      <h2>Timeline</h2>
      <h3>Mes 1</h3>
      <ul>${content.timeline?.month1?.map((m: string) => `<li>${m}</li>`).join('')}</ul>
      <h3>Mes 2</h3>
      <ul>${content.timeline?.month2?.map((m: string) => `<li>${m}</li>`).join('')}</ul>
      <h3>Mes 3</h3>
      <ul>${content.timeline?.month3?.map((m: string) => `<li>${m}</li>`).join('')}</ul>
    `;
  }

  // Si es Content/Posts
  if (Array.isArray(content)) {
    return content.map((post, i) => `
      <div class="card">
        <h3>Post ${i + 1} (${post.platform})</h3>
        <p>${post.copy.replace(/\n/g, '<br>')}</p>
        <p><strong>Hashtags:</strong> ${post.hashtags?.join(', ')}</p>
        <p><strong>CTA:</strong> ${post.cta}</p>
      </div>
    `).join('');
  }

  return `<pre>${JSON.stringify(content, null, 2)}</pre>`;
}
