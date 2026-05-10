class ForecastCalculator {
    constructor(windowSize = 3) {
        this.windowSize = windowSize;
    }

    movingAverage(historicalData, daysToForecast = 7) {
        if (!historicalData || historicalData.length === 0) {
            return new Array(daysToForecast).fill(0);
        }

        const forecast = [];
        // Копируем исходные данные, чтобы не мутировать оригинал
        const dataCopy = [...historicalData];

        for (let i = 0; i < daysToForecast; i++) {
            // Берем последние windowSize значений из ОРИГИНАЛЬНЫХ исторических данных
            const windowStart = Math.max(0, historicalData.length - this.windowSize + i);
            const windowData = historicalData.slice(windowStart);

            // Если окно меньше windowSize, берем что есть
            const avg = windowData.reduce((a, b) => a + b, 0) / windowData.length;
            forecast.push(Math.round(avg * 100) / 100);
        }

        return forecast;
    }

    calculateConfidenceInterval(historicalData, forecast) {
        if (!historicalData || historicalData.length < 3) {
            // Если мало данных, делаем интервал ±20%
            return {
                lower: forecast.map(v => Math.max(0, v * 0.8)),
                upper: forecast.map(v => v * 1.2)
            };
        }

        const mean = historicalData.reduce((a, b) => a + b, 0) / historicalData.length;
        const variance = historicalData.map(x => Math.pow(x - mean, 2)).reduce((a, b) => a + b, 0) / historicalData.length;
        let stdDev = Math.sqrt(variance);

        // Если стандартное отклонение слишком маленькое, делаем его 15% от среднего
        if (stdDev < mean * 0.1) {
            stdDev = mean * 0.15;
        }

        const zScore = 1.28; // для 80% доверительного интервала

        const marginOfError = zScore * stdDev;

        return {
            lower: forecast.map(v => Math.max(0, Math.round((v - marginOfError) * 100) / 100)),
            upper: forecast.map(v => Math.round((v + marginOfError) * 100) / 100)
        };
    }
}

module.exports = ForecastCalculator;