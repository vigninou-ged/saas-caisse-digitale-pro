export const TVA_RATE = 0.18
export const calculerHT  = (ttc: number): number => Math.round(ttc / (1 + TVA_RATE))
export const calculerTVA = (ht: number): number  => Math.round(ht * TVA_RATE)
export const calculerTTC = (ht: number): number  => Math.round(ht * (1 + TVA_RATE))
export const appliquerRemise = (montant: number, pct: number): number => Math.round(montant * (1 - pct / 100))
