class FiltersDto {
    constructor(startDate, endDate, granularity = 'day') {
        this.startDate = startDate;
        this.endDate = endDate;
        this.granularity = granularity; // 'day', 'week', 'month', 'year'
    }

    static fromQuery(query) {
        return new FiltersDto(
            query.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            query.endDate || new Date(),
            query.granularity || 'day'
        );
    }
}

module.exports = FiltersDto;