import { expect, Locator, Page} from '@playwright/test';
import { BasePage } from './basePage';

export class SelectionPage extends BasePage {
    private readonly origenButton: Locator;
    private readonly origenTextBox: Locator;
    private readonly destinoTextBox: Locator;
    private readonly aceptCookiesButton: Locator;
    private readonly availableCities: string[];
    private readonly confirmButton: Locator;
    private readonly searchButton: Locator;
    constructor(page: Page) {
        super(page);
        this.origenButton = page.getByRole('button', { name: 'Bogotá (BOG)' });
        this.origenTextBox = page.getByRole('textbox', { name: 'El foco se moverá al siguiente campo al seleccionar una opción' });
        this.destinoTextBox = page.getByRole('combobox', { name: 'El foco se moverá al siguiente campo al seleccionar una opción' });
        this.aceptCookiesButton = page.getByRole('button', { name: 'Aceptar' });
        this.availableCities = ['Bogota', 'Barranquilla', 'Medellin', 'Cali', 'Cartagena'];
        this.confirmButton = page.getByRole('button', { name: 'Confirmar' });
        this.searchButton = page.getByRole('button', { name: 'Buscar' });
    }

async selectRandomPassengers(): Promise<void> {
    const adultosTarget = Math.floor(Math.random() * 9) + 1;
    await this.setPassengerCount('Adultos', adultosTarget);
    const jovenesTarget = Math.floor(Math.random() * 6);
    await this.setPassengerCount('Jóvenes', jovenesTarget);
    const ninosTarget = Math.floor(Math.random() * 6);
    await this.setPassengerCount('Niños', ninosTarget);
    const bebesTarget = Math.floor(Math.random() * 4);
    await this.setPassengerCount('Bebés', bebesTarget);
    await this.confirmButton.click();
}

private async setPassengerCount(category: string, target: number): Promise<void> {
    // Encontrar el li que contiene la categoría por el texto
    const container = this.page.locator(`li:has-text("${category}")`);
    // El valor está en un input readonly dentro de .ui-num-ud_input
    const numberInput = container.locator('.ui-num-ud_input input');
    let current = parseInt(await numberInput.inputValue() || '0', 10);

    const plusButton = container.locator('.ui-num-ud_button.plus');
    const minusButton = container.locator('.ui-num-ud_button.minus');
    while (current < target) {
        await plusButton.click();
        await this.page.waitForTimeout(200);
        current++;
    }

    while (current > target) {
        await minusButton.click();
        await this.page.waitForTimeout(200);
        current--;
    }

}
    async selectCurrentVisibleDate(): Promise<string> {
    await this.page.waitForSelector('[role="gridcell"]:not(.hidden)', { timeout: 10000 });
    const gridCells = await this.page.locator('[role="gridcell"]:not(.hidden):not(.disabled)').all();
    const availableDates: { element: Locator; date: string }[] = [];
    for (const cell of gridCells) {
        const ariaLabel = await cell.getAttribute('aria-label');
        if (ariaLabel && ariaLabel.match(/\d{1,2}-\d{1,2}-\d{4}/)) {
            availableDates.push({ element: cell, date: ariaLabel });
        }
    }
    if (availableDates.length === 0) throw new Error('No hay fechas disponibles');
    const randomIndex = Math.floor(Math.random() * availableDates.length);
    const selected = availableDates[randomIndex];
    await selected.element.click();
    return selected.date;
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
    const fechaIda = await this.selectCurrentVisibleDate();
    let fechaVuelta = await this.selectCurrentVisibleDate();
    const parseDate = (dateStr: string): Date => {
        const [day, month, year] = dateStr.split('-');
        return new Date(`${year}-${month}-${day}`);
    };
    let attempts = 0;
    while (parseDate(fechaVuelta) <= parseDate(fechaIda) && attempts < 5) {
        fechaVuelta = await this.selectCurrentVisibleDate();
        attempts++;
    }
}
async clickSearchButton(): Promise<void> {
    await this.searchButton.click();
}}