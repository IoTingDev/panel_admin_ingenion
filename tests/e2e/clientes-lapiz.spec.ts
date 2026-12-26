// El lápiz de editar de Clientes debe quedar a la vista a 1440 px con la barra lateral expandida,
// también con nombres largos. Se mide la posición real, no la clase que la produce.
import { test, expect, type Page } from "@playwright/test";

async function entrar(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Contraseña").fill("demo1234");
  await page.getByRole("button", { name: "Ingresar al panel" }).click();
  await page.waitForURL((u) => !u.pathname.startsWith("/login"));
}

const NOMBRES = [
  "Corporación Internacional de Agroindustria y Comercialización de Productos del Campo S.A.S. Sucursal Colombia",
  "Agroindustrialcomercializadoradeproductosdelcampoyserviciosintegralescolombianos",
];

test("clientes 1440 px, barra expandida: el lápiz de cada fila queda dentro del área visible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await entrar(page);
  await page.goto("/clientes");
  await page.waitForLoadState("networkidle");
  const filas = page.locator("table.tabla-clientes tbody tr");
  // Precondición: sin filas no hay nada que medir (la prueba falla en vez de pasar en vacío).
  expect(await filas.count()).toBeGreaterThan(0);
  for (const nombre of [null, ...NOMBRES]) {
    if (nombre)
      await filas
        .first()
        .locator("td:first-child a")
        .evaluate((a, t) => (a.textContent = t), nombre);
    const medida = await page.locator("table.tabla-clientes").evaluate((t) => {
      const cont = t.parentElement as HTMLElement;
      const lapices = [...t.querySelectorAll("tbody tr td:last-child button")];
      return {
        lapices: lapices.length,
        derechaMax: Math.max(...lapices.map((b) => b.getBoundingClientRect().right)),
        contenedor: cont.getBoundingClientRect().right,
        desborde: cont.scrollWidth - cont.clientWidth,
      };
    });
    expect(medida.lapices).toBeGreaterThan(0);
    expect(medida.derechaMax).toBeLessThanOrEqual(medida.contenedor);
    expect(medida.desborde).toBeLessThanOrEqual(0);
  }
});
