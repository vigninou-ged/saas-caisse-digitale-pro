export const isSameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate()

export const formatDateHeure = (date: Date): string =>
  new Date(date).toLocaleString('fr-FR', { day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit' })

export const formatDate = (date: Date): string =>
  new Date(date).toLocaleDateString('fr-FR', { day:'2-digit', month:'2-digit', year:'numeric' })

export const formatHeure = (date: Date): string =>
  new Date(date).toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' })
