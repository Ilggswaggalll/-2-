class KpiDto {
    constructor(totalOrders, totalRevenue, averageCheck) {
        this.totalOrders = totalOrders;
        this.totalRevenue = totalRevenue;
        this.averageCheck = averageCheck;
    }

    static fromData(ordersCount, revenue) {
        const avgCheck = ordersCount > 0 ? revenue / ordersCount : 0;
        return new KpiDto(ordersCount, revenue, Math.round(avgCheck * 100) / 100);
    }
}

module.exports = KpiDto;