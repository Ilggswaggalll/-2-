/**
 * KPI Card component
 * @param {Object} props
 * @param {string} props.title - Card title
 * @param {string | number} props.value - Card value
 * @param {React.ComponentType} props.icon - Icon component
 * @param {string} [props.trend] - Trend text
 * @returns {JSX.Element}
 */
export function KPICard({ title, value, icon: Icon, trend }) {
  return (
    <div className="bg-neutral-800 rounded-lg shadow-lg p-6 border border-neutral-700">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-neutral-400">{title}</h3>
        <Icon className="text-cyan-400" size={24} />
      </div>
      <div className="text-3xl text-white mb-1">{value}</div>
      {trend && <div className="text-sm text-cyan-400">{trend}</div>}
    </div>
  );
}

