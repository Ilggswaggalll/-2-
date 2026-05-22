export function AnalyticsModal({ isOpen, onClose, title, items = [], onItemClick,
                                   valueKey = 'orders', valueLabel = 'заказов',
                                   isClickable}) {
    if (!isOpen) return null;

    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    // Базовые классы для элемента
    const baseClasses = "rounded-lg p-3 flex justify-between items-center transition-all duration-200";
    const clickableClasses = isClickable
        ? "cursor-pointer hover:bg-neutral-600 hover:scale-[1.02] active:scale-[0.98] bg-neutral-700/50"
        : "bg-neutral-700/30";

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
            onClick={handleOverlayClick}
        >
            <div className="bg-neutral-800 rounded-xl w-full max-w-md p-6 border border-neutral-700">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl text-white font-semibold">
                        {title}
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-neutral-400 hover:text-white transition-colors"
                    >
                        ✕
                    </button>
                </div>

                <div className="space-y-2 max-h-96 overflow-y-auto">
                    {items.length === 0 ? (
                        <div className="text-neutral-400 text-center py-8">
                            Нет данных за выбранный период
                        </div>
                    ) : (
                        items.map((item, index) => {
                            // Определяем значение в зависимости от ключа
                            let value = item[valueKey];

                            // Форматируем выручку
                            let displayValue = value;
                            if (valueKey === 'revenue') {
                                displayValue = `₽${value.toLocaleString()}`;
                            }

                            return (
                                <div
                                    key={index}
                                    onClick={() => {
                                        if (isClickable && onItemClick && item.id) {
                                            onItemClick(item.id, item.name);
                                            onClose();
                                        }
                                    }}
                                    className={baseClasses + ' ' + clickableClasses}
                                >
                                    <span className="text-white font-medium">
                                        {index + 1}. {item.name}
                                    </span>
                                    <span className="text-cyan-400 font-semibold">
                                        {displayValue} {valueKey === 'revenue' ? '' : valueLabel}
                                    </span>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>
        </div>
    );
}