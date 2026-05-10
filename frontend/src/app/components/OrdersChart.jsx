import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export function OrdersChart({ data }) {
    console.log('OrdersChart received data:', data);
    // Защита от undefined/null
    if (!data || !data.labels || !data.values || data.labels.length === 0) {
        return (
            <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
                <h3 className="text-xl text-white mb-4">Динамика заказов</h3>
                <div className="text-neutral-400 text-center py-12">Нет данных за выбранный период</div>
            </div>
        );
    }

    // Преобразуем даты в нормальный формат и сортируем
    const chartData = data.labels
        .map((label, index) => {
            // Парсим американскую дату MM/DD/YYYY
            const [month, day, year] = label.split('/');
            const dateObj = new Date(year, month - 1, day);
            const formattedDate = `${day}.${month}.${year}`;

            return {
                originalDate: dateObj,
                date: formattedDate,
                orders: data.values[index]
            };
        })
        .sort((a, b) => a.originalDate - b.originalDate); // Сортируем по дате

    return (
        <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
            <h3 className="text-xl text-white mb-4">Динамика заказов</h3>
            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
                    <XAxis dataKey="date" stroke="#a3a3a3" />
                    <YAxis stroke="#a3a3a3" />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#262626', border: '1px solid #404040', borderRadius: '0.5rem', color: '#fff' }}
                    />
                    <Line type="monotone" dataKey="orders" stroke="#22d3ee" strokeWidth={2} dot={{ fill: '#22d3ee' }} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}