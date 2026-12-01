import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

const PAGINAS = [
  { nombre: 'login', ruta: '/' },
  { nombre: 'ayuda', ruta: '/ayuda' },
];

for (const pagina of PAGINAS) {
  test(`sin violaciones críticas de accesibilidad en ${pagina.nombre}`, async ({
    page,
  }) => {
    await page.goto(pagina.ruta);

    const resultados = await new AxeBuilder({ page }).analyze();
    const criticas = resultados.violations.filter(
      (violacion) => violacion.impact === 'critical'
    );

    expect(criticas).toEqual([]);
  });
}
