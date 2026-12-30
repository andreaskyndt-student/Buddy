import { app } from "electron";
import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

const bestand = (): string => join(app.getPath('userData'), 'taken.json');
export type Taak = { id: number; titel: string; klaar: boolean }

export function leesTaken(): Taak[] {
    try {
        const taken = JSON.parse(readFileSync(bestand(), 'utf-8'));
        if (Array.isArray(taken)) {
            return taken.map((taak) => ({
                id: typeof taak.id === 'number' ? taak.id : Date.now(),
                titel: typeof taak.titel === 'string' ? taak.titel : '',
                klaar: typeof taak.klaar === 'boolean' ? taak.klaar : false,
            }));
        }
    } catch {
        return [];
    }
    return [];
}

export function bewaarTaken(taken: Taak[]): void {
    writeFileSync(bestand(), JSON.stringify(taken), 'utf-8');
}
