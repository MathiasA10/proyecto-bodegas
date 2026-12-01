import { test, expect } from '@playwright/test';

const clientEmail = process.env.E2E_CLIENT_EMAIL;
const clientPassword = process.env.E2E_CLIENT_PASSWORD;

async function iniciarSesionCliente(page) {
  await page.goto('/');
  await page.locator('input[type="email"]').fill(clientEmail);
  await page.locator('input[type="password"]').fill(clientPassword);
  await page.getByRole('button', { name: 'Ingresar' }).click();
  await expect(page).toHaveURL(/\/mapa/);
}

async function llegarAlPago(page) {
  await page.goto('/tienda/1');
  await expect(page.getByRole('heading', { name: 'Bodega E2E' })).toBeVisible();

  await page.getByRole('button', { name: 'Agregar' }).first().click();
  await expect(page.getByText('Producto agregado al carrito.')).toBeVisible();

  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('button', { name: 'Continuar' }).click();
}

async function completarPedido(page) {
  await page.getByPlaceholder('Tu nombre completo').fill('Cliente E2E');
  await page
    .getByPlaceholder('Teléfono / WhatsApp (9 dígitos)')
    .fill('999999999');
  await page.getByRole('button', { name: 'Confirmar pedido' }).click();
  await expect(page.getByRole('heading', { name: 'Pedido enviado' })).toBeVisible();
}

test.describe('compra como cliente', () => {
  test.skip(
    !clientEmail || !clientPassword,
    'Configura E2E_CLIENT_EMAIL y E2E_CLIENT_PASSWORD para probar el checkout.'
  );

  test('realiza un pedido de recojo con contra entrega y ve su boleta', async ({
    page,
  }) => {
    await iniciarSesionCliente(page);
    await llegarAlPago(page);
    await page.getByRole('button', { name: 'Continuar' }).click();
    await completarPedido(page);

    await expect(page.getByText(/B001-\d{8}/)).toBeVisible();

    await page.getByRole('button', { name: 'Ver boleta' }).click();
    await expect(page.getByText('IGV incluido (18%)')).toBeVisible();
    await expect(page.getByText('Comprobante de demostración')).toBeVisible();
    await expect(page.getByText(/B001-\d{8}/)).toBeVisible();
  });

  test('realiza un pedido con Yape', async ({ page }) => {
    await iniciarSesionCliente(page);
    await llegarAlPago(page);

    await page.locator('input[name="pago"]').first().check();
    await page.getByPlaceholder('999999999').fill('987654321');
    await page.getByRole('button', { name: 'Continuar' }).click();

    await completarPedido(page);
    await expect(page.getByText('Yape')).toBeVisible();
  });

  test('realiza un pedido con tarjeta aprobada', async ({ page }) => {
    await iniciarSesionCliente(page);
    await llegarAlPago(page);

    await page.getByText('Tarjeta', { exact: true }).click();
    await page.getByPlaceholder('4111 1111 1111 1111').fill('4111 1111 1111 1111');
    await page
      .getByPlaceholder('Nombre como aparece en la tarjeta')
      .fill('Cliente E2E');
    await page.getByPlaceholder('MM/AA').fill('12/30');
    await page.getByPlaceholder('123').fill('123');
    await page.getByRole('button', { name: 'Continuar' }).click();

    await completarPedido(page);
    await expect(page.getByText('Tarjeta')).toBeVisible();
  });

  test('muestra saldo insuficiente con tarjeta de prueba', async ({ page }) => {
    await iniciarSesionCliente(page);
    await llegarAlPago(page);

    await page.getByText('Tarjeta', { exact: true }).click();
    await page.getByPlaceholder('4111 1111 1111 1111').fill('4000 0000 0000 9995');
    await page
      .getByPlaceholder('Nombre como aparece en la tarjeta')
      .fill('Cliente E2E');
    await page.getByPlaceholder('MM/AA').fill('12/30');
    await page.getByPlaceholder('123').fill('123');
    await page.getByRole('button', { name: 'Continuar' }).click();

    await expect(page.getByText('Saldo insuficiente.')).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Confirmar pedido' })
    ).not.toBeVisible();
  });
});
