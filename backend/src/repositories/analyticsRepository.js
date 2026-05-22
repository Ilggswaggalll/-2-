const pool = require('../config/database');

class AnalyticsRepository {

    async getOrdersCount(startDate, endDate, shopId = null) {
        let query = `
            SELECT COUNT(*) as count
            FROM orders
            WHERE created_at BETWEEN $1 AND $2
        `;
        const params = [startDate, endDate];

        if (shopId) {
            query += ` AND coffee_shop_id = $3`;
            params.push(shopId);
        }

        const result = await pool.query(query, params);
        return parseInt(result.rows[0].count);
    }

    async getRevenue(startDate, endDate, shopId = null) {
        let query = `
            SELECT SUM(total_amount) as revenue
            FROM orders
            WHERE created_at BETWEEN $1 AND $2
        `;
        const params = [startDate, endDate];

        if (shopId) {
            query += ` AND coffee_shop_id = $3`;
            params.push(shopId);
        }

        const result = await pool.query(query, params);
        return parseInt(result.rows[0].revenue) || 0;
    }

    async getOrdersByDateGranularity(startDate, endDate, granularity, shopId = null) {
        let dateFormat;
        switch(granularity) {
            case 'day': dateFormat = 'day'; break;
            case 'week': dateFormat = 'week'; break;
            case 'month': dateFormat = 'month'; break;
            case 'year': dateFormat = 'year'; break;
            default: dateFormat = 'day';
        }

        let query = `
            SELECT
                DATE_TRUNC($1, created_at) as period,
                COUNT(*) as orders
            FROM orders
            WHERE created_at BETWEEN $2 AND $3
        `;
        const params = [granularity, startDate, endDate];

        if (shopId) {
            query += ` AND coffee_shop_id = $4`;
            params.push(shopId);
        }

        query += ` GROUP BY period ORDER BY period`;

        const result = await pool.query(query, params);
        return result.rows;
    }


    async getTopShopsByDate(date, limit = 5) {
        const query = `
        SELECT 
            cs.id,
            cs.name,
            COUNT(o.id) as orders
        FROM coffee_shops cs
        JOIN orders o ON cs.id = o.coffee_shop_id
        WHERE DATE(o.created_at) = $1
        GROUP BY cs.id, cs.name
        ORDER BY orders DESC
        LIMIT $2
    `;

        const result = await pool.query(query, [date, limit]);
        return result.rows;
    }

    async getTopShopsByRevenue(date, limit = 5) {
        const query = `
        SELECT 
            cs.id,
            cs.name,
            COALESCE(SUM(o.total_amount), 0) as revenue
        FROM coffee_shops cs
        JOIN orders o ON cs.id = o.coffee_shop_id
        WHERE DATE(o.created_at) = $1
        GROUP BY cs.id, cs.name
        ORDER BY revenue DESC
        LIMIT $2
    `;

        const result = await pool.query(query, [date, limit]);
        return result.rows;
    }

    async getTopShopsByHourInPeriod(hour, startDate, endDate, limit = 5) {
        const hourValue = hour.includes(':') ? parseInt(hour.split(':')[0]) : parseInt(hour);

        const query = `
        SELECT 
            cs.id,
            cs.name,
            COUNT(o.id) as orders
        FROM coffee_shops cs
        JOIN orders o ON cs.id = o.coffee_shop_id
        WHERE EXTRACT(HOUR FROM o.created_at) = $1
        AND o.created_at BETWEEN $2 AND $3
        GROUP BY cs.id, cs.name
        ORDER BY orders DESC
        LIMIT $4
    `;

        const result = await pool.query(query, [hourValue, startDate, endDate, limit]);
        return result.rows;
    }

    async getCoffeeshopsList(startDate, endDate, page = 1, limit = 10, sortBy = 'orders') {
        const offset = (page - 1) * limit;

        let query = `
            SELECT
                cs.id,
                cs.name,
                cs.description,
                cs.address,
                cs.latitude,
                cs.longitude,
                cs.opening_time,
                cs.closing_time,
                cs.coffee_shop_image,
                COUNT(o.id) as total_orders,
                COALESCE(SUM(o.total_amount), 0) as total_revenue
            FROM coffee_shops cs
                     LEFT JOIN orders o ON cs.id = o.coffee_shop_id
            WHERE o.created_at BETWEEN $1 AND $2 OR o.created_at IS NULL
            GROUP BY cs.id
        `;

        if (sortBy === 'orders') {
            query += ` ORDER BY total_orders DESC`;
        } else if (sortBy === 'revenue') {
            query += ` ORDER BY total_revenue DESC`;
        }

        query += ` LIMIT $3 OFFSET $4`;

        const result = await pool.query(query, [startDate, endDate, limit, offset]);
        const countResult = await pool.query('SELECT COUNT(*) FROM coffee_shops');

        return {
            items: result.rows,
            total: parseInt(countResult.rows[0].count),
            page,
            totalPages: Math.ceil(parseInt(countResult.rows[0].count) / limit)
        };
    }

    async getCoffeeshopById(id) {
        const query = `SELECT id, name, address, opening_time, closing_time FROM coffee_shops WHERE id = $1`;
        const result = await pool.query(query, [id]);
        return result.rows[0] || null;
    }

    async getTopProductsByShop(shopId, startDate, endDate, limit = 5) {
        const query = `
            SELECT
                mi.name as product_name,
                SUM(oi.quantity) as total_quantity,
                SUM(oi.total_price) as total_revenue
            FROM menu_items mi
                     JOIN order_items oi ON mi.id = oi.menu_item_id
                     JOIN orders o ON oi.order_id = o.id
            WHERE mi.coffee_shop_id = $1
              AND o.created_at BETWEEN $2 AND $3
            GROUP BY mi.id, mi.name
            ORDER BY total_quantity DESC
                LIMIT $4
        `;

        const result = await pool.query(query, [shopId, startDate, endDate, limit]);
        return result.rows;
    }

    async getHourlyDistribution(shopId, startDate, endDate) {
        let query = `
            SELECT
                EXTRACT(HOUR FROM created_at) as hour,
        COUNT(*) as orders_count
            FROM orders
            WHERE created_at BETWEEN $1 AND $2
        `;
        const params = [startDate, endDate];

        if (shopId) {
            query += ` AND coffee_shop_id = $3`;
            params.push(shopId);
        }

        query += ` GROUP BY hour ORDER BY hour`;

        const result = await pool.query(query, params);
        return result.rows;
    }

    async getWeeklyDistribution(shopId, startDate, endDate) {
        let query = `
            SELECT
                EXTRACT(DOW FROM created_at) as day_of_week,
                COUNT(*) as orders_count
            FROM orders
            WHERE created_at BETWEEN $1 AND $2
        `;
        const params = [startDate, endDate];

        if (shopId) {
            query += ` AND coffee_shop_id = $3`;
            params.push(shopId);
        }

        query += ` GROUP BY day_of_week ORDER BY day_of_week`;

        const result = await pool.query(query, params);
        return result.rows;
    }

    async getHistoricalData(metricType, startDate, endDate, shopId = null) {
        const query = `
        SELECT 
            DATE_TRUNC('day', created_at) as date,
            COUNT(*) as orders,
            SUM(total_amount) as revenue
        FROM orders
        WHERE created_at BETWEEN $1 AND $2
        ${shopId ? `AND coffee_shop_id = '${shopId}'` : ''}
        GROUP BY date
        ORDER BY date
    `;

        const result = await pool.query(query, [startDate, endDate]);

        if (metricType === 'orders') {
            return result.rows.map(r => ({
                date: r.date,
                value: parseInt(r.orders)
            }));
        } else {
            return result.rows.map(r => ({
                date: r.date,
                value: parseInt(r.revenue)
            }));
        }
    }

    // Топ-5 товаров по дате для конкретной кофейни
    async getTopProductsByDateForShop(shopId, date, limit = 5) {
        const query = `
        SELECT 
            mi.name as name,
            SUM(oi.quantity) as total_quantity
        FROM menu_items mi
        JOIN order_items oi ON mi.id = oi.menu_item_id
        JOIN orders o ON oi.order_id = o.id
        WHERE o.coffee_shop_id = $1
        AND DATE(o.created_at) = $2
        GROUP BY mi.id, mi.name
        ORDER BY total_quantity DESC
        LIMIT $3
    `;
        const result = await pool.query(query, [shopId, date, limit]);
        return result.rows;
    }

// Топ-5 товаров по часу для конкретной кофейни
    async getTopProductsByHourForShop(shopId, hour, startDate, endDate, limit = 5) {
        const hourValue = hour.includes(':') ? parseInt(hour.split(':')[0]) : parseInt(hour);
        const query = `
        SELECT 
            mi.name as name,
            SUM(oi.quantity) as total_quantity
        FROM menu_items mi
        JOIN order_items oi ON mi.id = oi.menu_item_id
        JOIN orders o ON oi.order_id = o.id
        WHERE o.coffee_shop_id = $1
        AND EXTRACT(HOUR FROM o.created_at) = $2
        AND o.created_at BETWEEN $3 AND $4
        GROUP BY mi.id, mi.name
        ORDER BY total_quantity DESC
        LIMIT $5
    `;
        const result = await pool.query(query, [shopId, hourValue, startDate, endDate, limit]);
        return result.rows;
    }
}

module.exports = AnalyticsRepository;