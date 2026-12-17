import bcrypt from 'bcryptjs';
import { prisma } from '../src/db';

const adminEmail = process.env.ADMIN_EMAIL ?? 'admin@local-market.kz';
const adminPassword = process.env.ADMIN_PASSWORD ?? 'MarketAdmin-2026!';
const cities = [{ city: 'Алматы', lat: 43.2383, lng: 76.9455 }, { city: 'Астана', lat: 51.1694, lng: 71.4491 }, { city: 'Шымкент', lat: 42.3417, lng: 69.5901 }];
const names = ['Айдана', 'Ерлан', 'Динара', 'Нұрлан', 'Алия', 'Данияр', 'Мадина', 'Арман', 'Жанна', 'Руслан'];
const categories = ['electronics', 'fashion', 'home', 'auto', 'kids', 'sport', 'books', 'other'];
const productNames = ['Смартфон', 'Ноутбук', 'Велосипед', 'Кресло', 'Наушники', 'Фотоаппарат', 'Часы', 'Планшет'];

async function main() {
  const admin = await prisma.user.upsert({ where: { email: adminEmail }, update: { role: 'ADMIN', blocked: false }, create: {
    firstName: 'Администратор', lastName: 'Local Market', phone: '+77000000000', email: adminEmail,
    passwordHash: await bcrypt.hash(adminPassword, 12), city: 'Алматы', role: 'ADMIN',
  } });
  const users = [];
  for (let i = 0; i < names.length; i++) {
    const c = cities[i % cities.length];
    users.push(await prisma.user.upsert({ where: { email: `seller${i + 1}@demo.local` }, update: {}, create: {
      firstName: names[i], lastName: `Сатушы${i + 1}`, phone: `+770100000${String(i + 1).padStart(2, '0')}`,
      email: `seller${i + 1}@demo.local`, passwordHash: await bcrypt.hash('DemoPass123!', 10), city: c.city, latitude: c.lat, longitude: c.lng,
    } }));
  }
  for (let i = 0; i < 24; i++) {
    const c = cities[i % cities.length];
    await prisma.listing.create({ data: {
      sellerId: users[i % users.length].id, title: `${productNames[i % productNames.length]} ${2020 + i % 6}`,
      description: 'Хорошее состояние, всё работает. Можно проверить при встрече.', priceKzt: 15000 + i * 7350,
      category: categories[i % categories.length], condition: ['GOOD', 'LIKE_NEW', 'NEW'][i % 3] as 'GOOD' | 'LIKE_NEW' | 'NEW',
      city: c.city, latitude: c.lat + (Math.random() - 0.5) * 0.08, longitude: c.lng + (Math.random() - 0.5) * 0.08,
      attributes: categories[i % categories.length] === 'electronics' ? { brand: ['Samsung', 'Apple', 'Xiaomi'][i % 3], memory: `${64 + (i % 4) * 64} ГБ`, ram: `${4 + (i % 4) * 2} ГБ`, year: 2020 + i % 6, androidVersion: `Android ${11 + i % 5}` } : {},
      dealType: ['SALE', 'NEGOTIABLE', 'EXCHANGE'][i % 3],
    } });
  }
  console.log(JSON.stringify({ admin: admin.email, adminPassword, demoPassword: 'DemoPass123!', demoUsers: users.length, demoListings: 24 }, null, 2));
}
main().finally(() => prisma.$disconnect());
