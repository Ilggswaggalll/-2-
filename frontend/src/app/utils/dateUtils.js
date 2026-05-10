/**
 * Получить диапазон дат по пресету
 * @param {string} preset - 'today', 'week', 'month', 'year'
 * @returns {{startDate: string, endDate: string}}
 */
export function getDateRangeFromPreset(preset) {
    const now = new Date();
    const endDate = now.toISOString().split('T')[0]; // YYYY-MM-DD

    let startDate = new Date();

    switch(preset) {
        case 'today':
            startDate = now;
            break;
        case 'week':
            startDate.setDate(now.getDate() - 7);
            break;
        case 'month':
            startDate.setMonth(now.getMonth() - 1);
            break;
        case 'year':
            startDate.setFullYear(now.getFullYear() - 1);
            break;
        default:
            startDate.setDate(now.getDate() - 30);
    }

    return {
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate
    };
}

/**
 * Форматировать дату для отображения
 */
export function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' });
}