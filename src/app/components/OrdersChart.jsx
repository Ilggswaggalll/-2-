import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

/**
 * Orders Chart component
 * @param {Object} props
 * @param {Array<{date: string, orders: number}>} props.data - Chart data
 * @returns {JSX.Element}
 */
export function OrdersChart({ data }) {
  return (
    <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
      <h3 className="text-xl text-white mb-4">Динамика заказов</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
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

