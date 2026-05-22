import { useEffect, useRef } from 'react';

export function CoffeeShopsMap({ shops, onShopClick }) {
    const mapRef = useRef(null);
    const mapInstanceRef = useRef(null);

    // Дефолтная картинка (если у кофейни нет фото)
    const defaultImage = 'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?q=80&w=2070&auto=format&fit=crop';

    // SVG иконки в цвете приложения (бирюзовый #22d3ee)
    const icons = {
        coffee: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" x2="6" y1="2" y2="4"/><line x1="10" x2="10" y1="2" y2="4"/><line x1="14" x2="14" y1="2" y2="4"/></svg>`,
        clock: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
        chart: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2"/><path d="M7 10l3-3 3 3 4-4"/><path d="M17 10V4h-3"/></svg>`,
        coins: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16v5"/><path d="M16 14.639V21"/><path d="M20 10.656V21"/><path d="m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15"/><path d="M4 18.463V21"/><path d="M8 14.656V21"/></svg>`,
        location: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
        close: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`
    };

    useEffect(() => {
        if (!window.ymaps || !shops || shops.length === 0) return;

        window.ymaps.ready(() => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.destroy();
            }

            const map = new window.ymaps.Map(mapRef.current, {
                center: [55.7558, 37.6173],
                zoom: 10,
                controls: ['zoomControl', 'geolocationControl']
            });

            map.options.set({
                suppressMapOpenBlock: true,
                minZoom: 5,
                maxZoom: 18
            });

            shops.forEach((shop) => {
                const lat = Number(shop.latitude);
                const lon = Number(shop.longitude);

                if (!lat || !lon || isNaN(lat) || isNaN(lon)) return;

                const shopImage = shop.coffee_shop_image || defaultImage;
                const uniqueId = `goto-shop-${shop.id}`;
                const balloonId = `balloon-${shop.id}`;

                const balloonContent = `
                    <div id="${balloonId}" style="position: relative;">
                        <!-- Кастомный крестик на фотке -->
                        <div 
                            id="close-btn-${shop.id}"
                            style="
                                position: absolute;
                                top: 8px;
                                right: 8px;
                                width: 28px;
                                height: 28px;
                                background: rgba(0,0,0,0.5);
                                border-radius: 50%;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                cursor: pointer;
                                z-index: 10;
                                backdrop-filter: blur(4px);
                            "
                            onclick="window.closeBalloon('${balloonId}')"
                        >
                            ${icons.close}
                        </div>
                        
                        <div style="
                            font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif; 
                            background: #ffffff; 
                            border-radius: 12px; 
                            padding: 0;
                            overflow: hidden;
                            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                            width: 220px;
                        ">
                            <!-- Фото кофейни -->
                            <div style="
                                height: 120px;
                                background-image: url('${shopImage}');
                                background-size: cover;
                                background-position: center;
                                position: relative;
                            ">
                                <div style="
                                    position: absolute;
                                    bottom: 0;
                                    left: 0;
                                    right: 0;
                                    background: linear-gradient(to top, rgba(0,0,0,0.6), transparent);
                                    padding: 6px 10px;
                                ">
                                    <span style="font-size: 18px; font-weight: 700; color: #ffffff;">${shop.name}</span>
                                </div>
                            </div>
                            
                            <div style="padding: 10px 12px 12px 12px;">
                                <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 6px;">
                                    ${icons.location}
                                    <span style="color: #4a4a4a; font-size: 12px;">${shop.address?.substring(0, 35) || 'Адрес не указан'}${shop.address?.length > 35 ? '…' : ''}</span>
                                </div>
                                <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 8px;">
                                    ${icons.clock}
                                    <span style="color: #4a4a4a; font-size: 12px;">${shop.opening_time?.slice(0,5) || '—'} — ${shop.closing_time?.slice(0,5) || '—'}</span>
                                </div>
                                <div style="height: 1px; background: #e5e5e5; margin: 6px 0;"></div>
                                <div style="display: flex; align-items: center; gap: 6px; margin-top: 6px; margin-bottom: 4px;">
                                    ${icons.coffee}
                                    <span style="color: #1a1a1a; font-size: 12px;">Заказов:</span>
                                    <span style="color: #22d3ee; font-weight: 600; margin-left: auto;">${shop.total_orders || 0}</span>
                                </div>
                                <div style="display: flex; align-items: center; gap: 6px; margin-bottom: 10px;">
                                    ${icons.coins}
                                    <span style="color: #1a1a1a; font-size: 12px;">Выручка:</span>
                                    <span style="color: #22d3ee; font-weight: 600; margin-left: auto;">₽${(shop.total_revenue || 0).toLocaleString()}</span>
                                </div>
                                <button 
                                    id="${uniqueId}" 
                                    style="
                                        width: 100%; 
                                        padding: 6px 10px; 
                                        background: #22d3ee; 
                                        border: none; 
                                        border-radius: 6px; 
                                        color: #000000; 
                                        font-weight: 500; 
                                        font-size: 12px; 
                                        cursor: pointer; 
                                        font-family: inherit; 
                                        transition: all 0.2s;
                                    "
                                    onmouseover="this.style.background='#06b6d4'"
                                    onmouseout="this.style.background='#22d3ee'"
                                >
                                    Перейти к аналитике
                                </button>
                            </div>
                        </div>
                    </div>
                `;

                const placemark = new window.ymaps.Placemark(
                    [lat, lon],
                    {
                        balloonContent: balloonContent,
                        hintContent: shop.name
                    },
                    {
                        preset: 'islands#blueCircleDotIcon',
                        iconColor: '#22d3ee'
                    }
                );

                placemark.events.add('balloonopen', () => {
                    setTimeout(() => {
                        const btn = document.getElementById(uniqueId);
                        if (btn) {
                            btn.onclick = () => {
                                onShopClick(shop.id, shop.name, shop.description,
                                    shop.address, shop.opening_time, shop.closing_time,
                                    shop.coffee_shop_image, shop.latitude, shop.longitude);
                                map.balloon.close();
                            };
                        }
                    }, 100);
                });

                map.geoObjects.add(placemark);
            });

            mapInstanceRef.current = map;
        });

        // Глобальная функция для закрытия балуна
        window.closeBalloon = (balloonId) => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.balloon.close();
            }
        };

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.destroy();
            }
            delete window.closeBalloon;
        };
    }, [shops, onShopClick]);

    return (
        <div
            ref={mapRef}
            style={{
                width: '100%',
                height: '100%',
                minHeight: '450px',
                borderRadius: '12px',
                overflow: 'hidden'
            }}
        />
    );
}