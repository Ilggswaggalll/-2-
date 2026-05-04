import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

/**
 * Peak Hours Chart component
 * @param {Object} props
 * @param {Array<{hour: string, orders: number}>} props.data - Chart data
 * @returns {JSX.Element}
 */
export function PeakHoursChart({ data }) {
  return (
    <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
      <h3 className="text-xl text-white mb-4">Распределение заказов по часам</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#404040" />
          <XAxis dataKey="hour" stroke="#a3a3a3" />
          <YAxis stroke="#a3a3a3" />
          <Tooltip
            contentStyle={{ backgroundColor: '#262626', border: '1px solid #404040', borderRadius: '0.5rem', color: '#fff' }}
          />
          <Bar dataKey="orders" fill="#22d3ee" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

