import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

/**
 * Products Chart component
 * @param {Object} props
 * @param {Array<{name: string, count: number}>} props.data - Chart data
 * @returns {JSX.Element}
 */
export function ProductsChart({ data }) {
    // Защита от пустых данных
    if (!data || data.length === 0) {
        return (
            <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
                <h3 className="text-xl text-white mb-4">Топ-10 товаров</h3>
                <div className="text-neutral-400 text-center py-12">Нет данных за выбранный период</div>
            </div>
        );
    }

    return (
        <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
            <h3 className="text-xl text-white mb-4">Топ-10 товаров</h3>
            <ResponsiveContainer width="100%" height={400}>
                <BarChart data={data} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
                    <XAxis type="number" stroke="#a3a3a3" />
                    <YAxis dataKey="name" type="category" width={150} stroke="#a3a3a3" />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#262626', border: '1px solid #404040', borderRadius: '0.5rem', color: '#fff' }}
                        formatter={(value) => [value, 'Количество продаж']}
                    />
                    <Bar dataKey="count" fill="#22d3ee" />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}