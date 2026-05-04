import { Calendar } from 'lucide-react';
import { useState } from 'react';

/**
 * Date Range Picker component
 * @param {Object} props
 * @param {(range: string) => void} props.onRangeChange - Callback for range change
 * @returns {JSX.Element}
 */
export function DateRangePicker({ onRangeChange }) {
  const [selected, setSelected] = useState('week');

  const ranges = [
    { id: 'today', label: 'Сегодня' },
    { id: 'week', label: 'Неделя' },
    { id: 'month', label: 'Месяц' },
    { id: 'custom', label: 'Произвольный' },
  ];

  const handleChange = (rangeId) => {
    setSelected(rangeId);
    onRangeChange(rangeId);
  };

  return (
    <div className="flex items-center gap-2">
      <Calendar className="text-neutral-400" size={20} />
      <select
        value={selected}
        onChange={(e) => handleChange(e.target.value)}
        className="bg-neutral-800 border border-neutral-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-cyan-400"
      >
        {ranges.map((range) => (
          <option key={range.id} value={range.id}>
            {range.label}
          </option>
        ))}
      </select>
    </div>
  );
}

