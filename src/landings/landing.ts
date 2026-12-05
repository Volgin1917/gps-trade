// Клиентский бандл посадочной страницы товара.
// Статичный HTML генерируется скриптом scripts/build-landings.mjs,
// а этот скрипт только «оживляет» CTA (модалка, форма, toast, drawer)
// через общий модуль interactions.ts.
import '../styles/site.css';
import '../styles/landing.css';
import { initInteractions } from '../site/interactions';

initInteractions();
