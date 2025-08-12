
# MMSE·PRO — Flujo guiado (estático)

Herramienta *ready-to-deploy* para profesionales: inicia el test, avanza ítem por ítem, calcula puntaje y categoría al instante. 
**No requiere backend** — funciona en GitHub Pages / Netlify.

## Uso
1. Abre `index.html`.
2. Presiona **Iniciar test**.
3. Marca cada ítem con botones o teclado (`1` correcto, `0` incorrecto, `Enter/→` siguiente, `←` anterior).
4. Al terminar: verás el total, categoría, detalle por sección; puedes **Imprimir/Guardar en PDF** o **Exportar JSON**.

## Configuración
- Edita umbrales en la pantalla de inicio o en `TEST.thresholds` en `app.js`.
- Cambia textos/ítems en `TEST.sections` para adaptar a otros instrumentos (TUG, Tinetti, etc.).
- Paleta negro/blanco/dorado definida en `styles.css`.

## Ética/Legal
Recurso educativo para uso profesional. Si se gestionan datos sensibles, añade consentimiento y política de privacidad acorde a tu institución.
