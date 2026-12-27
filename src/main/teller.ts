import { app } from 'electron';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const bestand = (): string => join(app.getPath('userData'), 'teller.json');

export function leesTeller(): number {
    try {
        const { aantal } = JSON.parse(readFileSync(bestand(), 'utf-8'));
        return Number.isInteger(aantal) ? aantal : 0;
    } catch {
        return 0;
    }
}

export function wijzigTeller(verschil: number): number {
    const aantal = Math.max(leesTeller() + verschil);
    writeFileSync(bestand(), JSON.stringify({ aantal }), 'utf-8');
    return aantal;
}