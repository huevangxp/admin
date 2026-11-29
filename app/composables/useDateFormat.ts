import dayjs from 'dayjs'

export function useDateFormat() {
  function formatDate(date?: string | number | Date | null, format = 'DD/MM/YYYY'): string {
    if (!date) return ''
    const parsed = dayjs(date)
    return parsed.isValid() ? parsed.format(format) : ''
  }

  function formatDateTime(date?: string | number | Date | null): string {
    return formatDate(date, 'DD/MM/YYYY HH:mm:ss')
  }

  function formatYear(date?: string | number | Date | null): string {
    return formatDate(date ?? new Date(), 'YYYY')
  }

  return {
    formatDate,
    formatDateTime,
    formatYear,
  }
}
