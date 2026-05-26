export const formatCFA = (montant: number): string =>
  new Intl.NumberFormat('fr-FR', { style: 'decimal', minimumFractionDigits: 0, maximumFractionDigits: 0 })
    .format(Math.round(montant)) + ' FCFA'

export const formatMontant = (montant: number): string =>
  new Intl.NumberFormat('fr-FR', { style: 'decimal', minimumFractionDigits: 0, maximumFractionDigits: 0 })
    .format(Math.round(montant))
