class ForecastCalculator {
    constructor(windowSize = 3) {
        this.windowSize = windowSize;
    }

    movingAverage(historicalData, daysToForecast = 7) {
        if (!historicalData || historicalData.length === 0) {
            return new Array(daysToForecast).fill(0);
        }

        const forecast = [];
        // Используем копию исторических данных для последовательного прогноза
        const workingData = [...historicalData];

        for (let i = 0; i < daysToForecast; i++) {
            // Берем последние windowSize значений из рабочего массива
            const windowStart = Math.max(0, workingData.length - this.windowSize);
            const windowData = workingData.slice(windowStart);

            const avg = windowData.reduce((a, b) => a + b, 0) / windowData.length;
            const roundedAvg = Math.round(avg * 100) / 100;
            forecast.push(roundedAvg);

            // Добавляем прогнозное значение для следующей итерации
            workingData.push(roundedAvg);
        }

        return forecast;
    }

    calculateConfidenceInterval(historicalData, forecast) {
        if (!historicalData || historicalData.length < 3) {
            return {
                lower: forecast.map(v => Math.max(0, v * 0.7)),
                upper: forecast.map(v => v * 1.3)
            };
        }

        const mean = historicalData.reduce((a, b) => a + b, 0) / historicalData.length;
        const variance = historicalData.map(x => Math.pow(x - mean, 2)).reduce((a, b) => a + b, 0) / historicalData.length;
        let stdDev = Math.sqrt(variance);

        if (stdDev < mean * 0.1 || stdDev === 0) {
            stdDev = mean * 0.15;
        }

        const zScore = 1.28;
        const marginOfError = zScore * stdDev;

        return {
            lower: forecast.map(v => Math.max(0, Math.round((v - marginOfError) * 100) / 100)),
            upper: forecast.map(v => Math.round((v + marginOfError) * 100) / 100)
        };
    }
}

module.exports = ForecastCalculator;