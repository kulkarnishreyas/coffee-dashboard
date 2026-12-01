// Fallback data used when the app runs locally with `npm run dev`
// (there is no Lambda on your laptop, so /api/stats doesn't exist there).
export const SAMPLE = {
  generatedAt: new Date().toISOString(),
  source: 'sample data (local)',
  kpis: { revenue: 4821, orders: 893, avgOrder: 5.4, topItem: 'Flat white' },
  daily: [
    { day: 'Mon', orders: 112 },
    { day: 'Tue', orders: 98 },
    { day: 'Wed', orders: 131 },
    { day: 'Thu', orders: 120 },
    { day: 'Fri', orders: 156 },
    { day: 'Sat', orders: 171 },
    { day: 'Sun', orders: 105 },
  ],
  recent: [
    { id: 1041, item: 'Flat white', size: 'M', total: 4.2, time: '09:14' },
    { id: 1040, item: 'Cappuccino', size: 'L', total: 4.8, time: '09:11' },
    { id: 1039, item: 'Espresso', size: 'S', total: 2.6, time: '09:07' },
    { id: 1038, item: 'Iced latte', size: 'L', total: 5.1, time: '09:02' },
    { id: 1037, item: 'Mocha', size: 'M', total: 4.9, time: '08:58' },
  ],
};
