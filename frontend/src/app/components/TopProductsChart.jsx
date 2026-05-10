import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function TopProductsChart({ data }) {
    if (!data || data.length === 0) {
        return (
            <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
                <h3 className="text-xl text-white mb-4">Топ товаров в кофейне</h3>
                <div className="text-neutral-400 text-center py-12">Нет данных о товарах</div>
            </div>
        );
    }

    // Преобразуем данные в нужный формат
    const formattedData = data.map(item => ({
        name: item.product_name,
        count: parseInt(item.total_quantity)
    }));

    return (
        <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
            <h3 className="text-xl text-white mb-4">Топ-5 товаров</h3>
            <ResponsiveContainer width="100%" height={400}>
                <BarChart data={formattedData} layout="vertical">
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