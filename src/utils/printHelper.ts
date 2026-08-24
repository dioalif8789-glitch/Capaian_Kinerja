/**
 * Print Helper Utility
 * Provides isolated, clean, multi-page landscape and portrait printing for official Kejaksaan documents.
 */

export interface PrintOptions {
  title?: string;
  landscape?: boolean;
  onBeforePrint?: () => void;
  onAfterPrint?: () => void;
}

export function printElement(
  elementOrSelector: HTMLElement | string | null,
  options: PrintOptions = {}
): Promise<boolean> {
  return new Promise((resolve) => {
    const {
      title = 'Laporan Realisasi Anggaran Kejaksaan Negeri Tarakan TA 2026',
      landscape = true,
      onBeforePrint,
      onAfterPrint,
    } = options;

    if (onBeforePrint) onBeforePrint();

    let targetElement: HTMLElement | null = null;
    if (typeof elementOrSelector === 'string') {
      targetElement = document.querySelector(elementOrSelector);
    } else {
      targetElement = elementOrSelector;
    }

    if (!targetElement) {
      console.warn('Print target element not found. Falling back to window.print()');
      try {
        window.print();
        if (onAfterPrint) onAfterPrint();
        resolve(true);
      } catch (e) {
        console.error('window.print fallback failed:', e);
        if (onAfterPrint) onAfterPrint();
        resolve(false);
      }
      return;
    }

    try {
      // 1. Remove any old print iframe if still present
      const oldFrame = document.getElementById('__isolated_print_frame__');
      if (oldFrame) {
        oldFrame.remove();
      }

      // 2. Create invisible iframe
      const iframe = document.createElement('iframe');
      iframe.id = '__isolated_print_frame__';
      iframe.style.position = 'fixed';
      iframe.style.right = '0';
      iframe.style.bottom = '0';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      iframe.style.visibility = 'hidden';
      document.body.appendChild(iframe);

      const frameDoc = iframe.contentWindow?.document || iframe.contentDocument;
      if (!frameDoc || !iframe.contentWindow) {
        throw new Error('Cannot access iframe document');
      }

      // 3. Collect existing stylesheets and style tags
      let styleTags = '';
      const styles = document.querySelectorAll('style, link[rel="stylesheet"]');
      styles.forEach((styleNode) => {
        styleTags += styleNode.outerHTML + '\n';
      });

      // 4. Clone target element and sanitize transforms
      const clone = targetElement.cloneNode(true) as HTMLElement;
      clone.style.transform = 'none';
      clone.style.transformOrigin = 'initial';
      clone.style.margin = '0 auto';
      clone.style.maxWidth = '100%';
      clone.style.width = '100%';
      clone.style.boxShadow = 'none';

      // Remove unwanted UI buttons inside clone
      const noPrintElements = clone.querySelectorAll('.no-print, .print\\:hidden, button');
      noPrintElements.forEach((el) => el.remove());

      // 5. Build HTML content
      const printHtml = `
        <!DOCTYPE html>
        <html lang="id">
          <head>
            <meta charset="utf-8" />
            <title>${title}</title>
            ${styleTags}
            <style>
              @page {
                size: ${landscape ? 'landscape' : 'portrait'};
                margin: 8mm;
              }
              *, *::before, *::after {
                box-sizing: border-box;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
              html, body {
                margin: 0 !important;
                padding: 0 !important;
                background-color: #ffffff !important;
                color: #0f172a !important;
                font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
                width: 100% !important;
                height: auto !important;
                overflow: visible !important;
              }
              .no-print, .print\\:hidden, button {
                display: none !important;
              }
              table {
                width: 100% !important;
                max-width: 100% !important;
                border-collapse: collapse !important;
                page-break-inside: auto;
              }
              tr {
                page-break-inside: avoid;
                page-break-after: auto;
              }
              thead {
                display: table-header-group;
              }
              tfoot {
                display: table-footer-group;
              }
              img {
                max-width: 100%;
                height: auto;
                -webkit-print-color-adjust: exact !important;
                print-color-adjust: exact !important;
              }
            </style>
          </head>
          <body class="bg-white text-slate-900 p-4">
            <div class="print-container">
              ${clone.outerHTML}
            </div>
          </body>
        </html>
      `;

      frameDoc.open();
      frameDoc.write(printHtml);
      frameDoc.close();

      // 6. Trigger print after images/styles load
      setTimeout(() => {
        try {
          iframe.contentWindow?.focus();
          iframe.contentWindow?.print();
          if (onAfterPrint) onAfterPrint();
          
          // Cleanup after 2 seconds
          setTimeout(() => {
            iframe.remove();
            resolve(true);
          }, 2000);
        } catch (printErr) {
          console.warn('Iframe print failed, falling back to direct window.print:', printErr);
          window.print();
          if (onAfterPrint) onAfterPrint();
          iframe.remove();
          resolve(true);
        }
      }, 350);

    } catch (err) {
      console.warn('Isolated frame print failed, using standard window.print:', err);
      try {
        window.print();
        if (onAfterPrint) onAfterPrint();
        resolve(true);
      } catch (fallbackErr) {
        console.error('Both print methods failed:', fallbackErr);
        if (onAfterPrint) onAfterPrint();
        resolve(false);
      }
    }
  });
}
