import { expect, Locator, Page} from '@playwright/test';
import { BasePage } from './basePage';

export class SelectionPage extends BasePage {
    private readonly origenButton: Locator;
    private readonly origenTextBox: Locator;
    private readonly destinoTextBox: Locator;
    private readonly aceptCookiesButton: Locator;
    private readonly availableCities: string[];
    constructor(page: Page) {
        super(page);
        this.origenButton = page.getByRole('button', { name: 'Bogotá (BOG)' });
        this.origenTextBox = page.getByRole('textbox', { name: 'El foco se moverá al siguiente campo al seleccionar una opción' });
        this.destinoTextBox = page.getByRole('combobox', { name: 'El foco se moverá al siguiente campo al seleccionar una opción' });
        this.aceptCookiesButton = page.getByRole('button', { name: 'Aceptar' });
        this.availableCities = ['Bogota', 'Barranquilla', 'Medellin', 'Cali', 'Cartagena'];

    }
    async selectFlight(): Promise<void> {
    await this.aceptCookiesButton.click();
    const randomOrigin = this.availableCities[Math.floor(Math.random() * this.availableCities.length)];
    await this.origenButton.click();
    await this.origenTextBox.fill(randomOrigin);
    await this.destinoTextBox.click();
    await this.page.waitForSelector('[role="option"]', { timeout: 5000 });
    const options = await this.page.locator('[role="option"]').all();
    if (options.length === 0) {
        throw new Error('No hay opciones de destino disponibles');
    }
    const randomIndex = Math.floor(Math.random() * options.length);
    await options[randomIndex].click();
    await this.page.waitForSelector('[role="gridcell"]:not(.hidden)', { timeout: 10000 });
    const gridCells = await this.page.locator('[role="gridcell"]:not(.hidden):not(.disabled)').all();
    const availableDates: { element: Locator; date: string; day: string }[] = [];
    for (const cell of gridCells) {
        const arialabel = await cell.getAttribute('aria-label');
        if (arialabel && arialabel.match(/\d{1,2}-\d{1,2}-\d{4}/)) {
            const isDisabled = await cell.getAttribute('aria-disabled');
            if (isDisabled !== 'true') {
                const dayText = await cell.textContent();
                availableDates.push({
                    element: cell,
                    date: arialabel,
                    day: dayText?.trim() || ''
                });
            }}}
    if (availableDates.length === 0) {
        throw new Error('No hay fechas disponibles en el calendario');
    }
    const randomDateIndex = Math.floor(Math.random() * availableDates.length);
    const selected = availableDates[randomDateIndex];
    await selected.element.click();
}}