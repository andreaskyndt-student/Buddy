import { app } from 'electron';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const bestand = (): string => join(app.getPath('userData'), 'teller.json');
export type Tellers = { kills: number; diamonds: number }

export function leesTeller(): Tellers {
    try {
        const { kills, diamonds } = JSON.parse(readFileSync(bestand(), 'utf-8'));
        return {
            kills: Number.isInteger(kills) ? kills : 0,
            diamonds: Number.isInteger(diamonds) ? diamonds : 0,
        };
    } catch {
        return { kills: 0, diamonds: 0 };
    }
}

export function wijzigTeller(verschil: number, soort: 'kills' | 'diamonds'): Tellers {
    const teller = leesTeller();
    const nieuweWaarde = Math.max(teller[soort] + verschil, 0);
    const copy = { ...teller, [soort]: nieuweWaarde };
    writeFileSync(bestand(), JSON.stringify(copy), 'utf-8');
    return copy;
}