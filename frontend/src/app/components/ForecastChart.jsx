import { useMemo, useState } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Area,
} from 'recharts';

export function ForecastChart({ data, title }) {
    const [showConfidence, setShowConfidence] = useState(true);

    // Проверка данных
    const hasEnoughData =
        data &&
        data.historicalValues &&
        data.historicalValues.length >= 4;

    // Подготовка данных
    const {
        chartData,
        confidenceData,
    } = useMemo(() => {
        if (!hasEnoughData) {
            return {
                chartData: [],
                confidenceData: [],
            };
        }

        const forecastLen = data.forecastValues?.length || 0;

        // Нормализуем confidence values
        const cleanLower = (data.confidenceLower || [])
            .slice(0, forecastLen)
            .map((value, index) => {
                const lower = value ?? 0;
                const upper = data.confidenceUpper?.[index] ?? 0;

                return Math.min(lower, upper);
            });

        const cleanUpper = (data.confidenceUpper || [])
            .slice(0, forecastLen)
            .map((value, index) => {
                const upper = value ?? 0;
                const lower = data.confidenceLower?.[index] ?? 0;

                return Math.max(lower, upper);
            });

        const fullChartData = [];

        // Исторические данные
        for (let i = 0; i < data.historicalLabels.length; i++) {
            fullChartData.push({
                date: data.historicalLabels[i],
                historicalValue: data.historicalValues[i],
                forecastValue: null,
                lower: null,
                upper: null,
            });
        }

        // Прогноз
        for (let i = 0; i < forecastLen; i++) {
            fullChartData.push({
                date: data.forecastLabels[i],
                historicalValue: null,
                forecastValue: data.forecastValues[i],
                lower: cleanLower[i],
                upper: cleanUpper[i],
            });
        }

        // Отдельный dataset для confidence area
        const confidenceOnly = fullChartData.filter(
            item =>
                item.lower !== null &&
                item.upper !== null
        );

        return {
            chartData: fullChartData,
            confidenceData: confidenceOnly,
        };
    }, [data, hasEnoughData]);

    // Если данных мало
    if (!hasEnoughData) {
        return (
            <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
                <h3 className="text-xl text-white mb-4">
                    {title}
                </h3>

                <div className="text-neutral-400 text-center py-12">
                    <p className="text-lg mb-2">
                        📊 Недостаточно данных для прогноза
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl text-white">
                    {title}
                </h3>

                <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                        type="checkbox"
                        checked={showConfidence}
                        onChange={(e) =>
                            setShowConfidence(e.target.checked)
                        }
                        className="w-4 h-4 rounded border-neutral-600 bg-neutral-700 text-cyan-400"
                    />

                    <span className="text-sm text-neutral-400">
                        Доверительный интервал
                    </span>
                </label>
            </div>

            <ResponsiveContainer width="100%" height={350}>
                <LineChart
                    data={chartData}
                    margin={{
                        top: 10,
                        right: 20,
                        left: 0,
                        bottom: 0,
                    }}
                >
                    <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#404040"
                    />

                    <XAxis
                        dataKey="date"
                        stroke="#a3a3a3"
                        tick={{ fill: '#a3a3a3' }}
                    />

                    <YAxis
                        stroke="#a3a3a3"
                        tick={{ fill: '#a3a3a3' }}
                    />

                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#262626',
                            border: '1px solid #404040',
                            borderRadius: '0.75rem',
                            color: '#fff',
                        }}
                    />

                    {/* CONFIDENCE INTERVAL */}
                    {showConfidence && confidenceData.length > 0 && (
                        <Area
                            type="monotone"
                            data={confidenceData}
                            dataKey="upper"
                            baseLine={(point) => point.lower}
                            stroke="none"
                            fill="#22d3ee"
                            fillOpacity={0.18}
                            isAnimationActive={false}
                        />
                    )}

                    {/* ПРОГНОЗ */}
                    <Line
                        type="monotone"
                        dataKey="forecastValue"
                        stroke="#fbbf24"
                        strokeWidth={3}
                        strokeDasharray="6 6"
                        dot={{
                            fill: '#fbbf24',
                            r: 4,
                        }}
                        activeDot={{
                            r: 6,
                        }}
                        connectNulls={false}
                        name="Прогноз"
                    />

                    {/* ИСТОРИЯ */}
                    <Line
                        type="monotone"
                        dataKey="historicalValue"
                        stroke="#22d3ee"
                        strokeWidth={3}
                        dot={{
                            fill: '#22d3ee',
                            r: 4,
                        }}
                        activeDot={{
                            r: 6,
                        }}
                        connectNulls={false}
                        name="Исторические данные"
                    />
                </LineChart>
            </ResponsiveContainer>

            {/* LEGEND */}
            <div className="flex flex-wrap justify-center gap-6 mt-6 text-sm">
                <div className="flex items-center gap-2">
                    <div className="w-5 h-0.5 bg-cyan-400"></div>

                    <span className="text-neutral-400">
                        Исторические данные
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    <div className="w-5 h-0.5 bg-yellow-400 border-t-2 border-dashed"></div>

                    <span className="text-neutral-400">
                        Прогноз
                    </span>
                </div>

                {showConfidence && (
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-3 bg-cyan-400/30 border border-cyan-400 rounded"></div>

                        <span className="text-neutral-400">
                            Доверительный интервал (80%)
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}

