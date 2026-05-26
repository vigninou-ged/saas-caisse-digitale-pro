import type { Vente } from '../types'

export interface CertificationMECeF {
  nim: string; signature: string; qrData: string; compteur: number; dateEmission: Date
}

let compteur = 0
try { compteur = parseInt(localStorage.getItem('mecef_compteur') || '0', 10) } catch {}

const genRef = () => {
  const d = new Date().toISOString().slice(0,10).replace(/-/g,'')
  return `BJ${d}${Math.random().toString(36).substring(2,8).toUpperCase()}`
}

export const mecefService = {
  soumettre: async (vente: Vente): Promise<CertificationMECeF> => {
    // Timeout 10s
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000)
    try {
      await new Promise<void>((resolve, reject) => {
        setTimeout(() => resolve(), 800)
      })
      if (Math.random() < 0.03) throw new Error('MECeF DGI temporairement indisponible')
      compteur += 1
      try { localStorage.setItem('mecef_compteur', String(compteur)) } catch {}
      return { nim:'BJ-2024-MOCK001', signature:Math.random().toString(36).substring(2,12).toUpperCase(), qrData:`https://mecef.impots.bj/verify/${vente.id}?ref=${genRef()}`, compteur, dateEmission:new Date() }
    } finally {
      clearTimeout(timeout)
    }
  },
}
