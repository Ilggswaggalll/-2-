import { useMemo, useState } from 'react';
import {
    ComposedChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Area,
    Brush,
} from 'recharts';

export function ForecastChart({ data, title }) {
    const [showConfidence, setShowConfidence] = useState(true);
    const [domain, setDomain] = useState({ startIndex: 0, endIndex: undefined });

    // Проверка данных
    const hasEnoughData =
        data &&
        data.historicalValues &&
        data.historicalValues.length >= 3;

    // Подготовка данных
    const chartData = useMemo(() => {
        if (!hasEnoughData) return [];

        const forecastLen = data.forecastValues?.length || 0;
        const cleanLower = (data.confidenceLower || [])
            .slice(0, forecastLen)
            .map(v => (v !== null && v !== undefined) ? v : 0);
        const cleanUpper = (data.confidenceUpper || [])
            .slice(0, forecastLen)
            .map(v => (v !== null && v !== undefined) ? v : 0);

        const result = [];

        for (let i = 0; i < data.historicalLabels.length; i++) {
            result.push({
                date: data.historicalLabels[i],
                historicalValue: data.historicalValues[i],
                forecastValue: null,
                lower: null,
                upper: null,
            });
        }

        for (let i = 0; i < forecastLen; i++) {
            result.push({
                date: data.forecastLabels[i],
                historicalValue: null,
                forecastValue: data.forecastValues[i],
                lower: cleanLower[i],
                upper: cleanUpper[i],
            });
        }

        return result;
    }, [data, hasEnoughData]);

    // Количество дней прогноза
    const forecastDays = data?.forecastValues?.length || 0;

    // Разные заголовки в зависимости от периода
    const getTitle = () => {
        const days = forecastDays;
        if (days === 0 || !days) return title;
        if (days === 1) return `${title} на 1 день`;
        if (days <= 7) return `${title} на ${days} дней`;
        if (days <= 14) return `${title} на 2 недели`;
        if (days <= 30) return `${title} на месяц`;
        return `${title} на ${days} дней`;
    };

    if (!hasEnoughData) {
        return (
            <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
                <h3 className="text-xl text-white mb-4">{title}</h3>
                <div className="text-neutral-400 text-center py-12">
                    <p className="text-lg mb-2">📊 Недостаточно данных для прогноза</p>
                </div>
            </div>
        );
    }

    // Если данных много (>30 точек), показываем только последние 30 для читаемости
    const displayData = chartData.length > 30
        ? chartData.slice(-Math.min(40, chartData.length))
        : chartData;




    return (
        <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                <h3 className="text-xl text-white">{getTitle()}</h3>

                <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer select-none">
                        <input
                            type="checkbox"
                            checked={showConfidence}
                            onChange={(e) => setShowConfidence(e.target.checked)}
                            className="w-4 h-4 rounded border-neutral-600 bg-neutral-700 text-cyan-400"
                        />
                        <span className="text-sm text-neutral-400">
                            Доверительный интервал (80%)
                        </span>
                    </label>
                </div>
            </div>

            <ResponsiveContainer width="100%" height={400}>
                <ComposedChart data={displayData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
                    <XAxis
                        dataKey="date"
                        stroke="#a3a3a3"
                        tick={{ fill: '#a3a3a3', fontSize: 11 }}
                        angle={-45}
                        textAnchor="end"
                        height={60}
                        interval="preserveStartEnd"
                    />
                    <YAxis
                        stroke="#a3a3a3"
                        tick={{ fill: '#a3a3a3' }}
                        width={50}
                    />
                    <Tooltip
                        contentStyle={{
                            backgroundColor: '#1f1f1f',
                            border: '1px solid #404040',
                            borderRadius: '0.5rem',
                            color: '#fff',
                        }}
                        formatter={(value, name) => {
                            if (value === null || value === undefined) return ['—', '—'];
                            if (name === 'historicalValue') return [Math.round(value), 'Исторические данные'];
                            if (name === 'forecastValue') return [Math.round(value), 'Прогноз'];
                            return [Math.round(value), name];
                        }}
                        labelFormatter={(label) => `Дата: ${label}`}
                    />

                    {/* Доверительный интервал */}
                    {showConfidence && (
                        <Area
                            type="monotone"
                            dataKey="upper"
                            stroke="none"
                            fill="#22d3ee"
                            fillOpacity={0.25}
                            name="Верхняя граница"
                        />
                    )}
                    {showConfidence && (
                        <Area
                            type="monotone"
                            dataKey="lower"
                            stroke="none"
                            fill="#22d3ee"
                            fillOpacity={0.25}
                            name="Нижняя граница"
                        />
                    )}

                    {/* Прогноз */}
                    <Line
                        type="monotone"
                        dataKey="forecastValue"
                        stroke="#fbbf24"
                        strokeWidth={2.5}
                        strokeDasharray="6 6"
                        dot={{ fill: '#fbbf24', r: 3 }}
                        activeDot={{ r: 5 }}
                        connectNulls={false}
                        name="forecastValue"
                    />

                    {/* История */}
                    <Line
                        type="monotone"
                        dataKey="historicalValue"
                        stroke="#22d3ee"
                        strokeWidth={2.5}
                        dot={{ fill: '#22d3ee', r: 3 }}
                        activeDot={{ r: 5 }}
                        connectNulls={false}
                        name="historicalValue"
                    />
                </ComposedChart>
            </ResponsiveContainer>

            {/* Легенда */}
            <div className="flex flex-wrap justify-center gap-6 mt-6 text-sm">
                <div className="flex items-center gap-2">
                    <div className="w-5 h-0.5 bg-cyan-400"></div>
                    <span className="text-neutral-400">Исторические данные</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-5 h-0.5 bg-yellow-400 border-t-2 border-dashed"></div>
                    <span className="text-neutral-400">Прогноз</span>
                </div>
                {showConfidence && (
                    <div className="flex items-center gap-2 group relative">
                        <div className="w-5 h-3 bg-cyan-400/30 border border-cyan-400 rounded"></div>
                        <span className="text-neutral-400 cursor-help">Доверительный интервал (80%)</span>

                        {/* Всплывающая подсказка */}
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-neutral-900 border border-neutral-700 rounded-lg text-xs text-neutral-300 whitespace-nowrap opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10 pointer-events-none">
                            <p class="font-medium text-cyan-400 mb-1">Что это значит?</p>
                            <p>С вероятностью 80% реальное значение</p>
                            <p>попадет в голубую область.</p>
                            <p class="text-neutral-500 mt-1">Прогноз — это оценка,</p>
                            <p class="text-neutral-500">а не точное предсказание.</p>
                            <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 w-2 h-2 bg-neutral-900 border-r border-b border-neutral-700 rotate-45"></div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}