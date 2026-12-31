// Вымышленные цены гостевого дома, € с НДС. Пара [будни, выходные]: выходные это ночи с пятницы и с субботы.
const PRICE = { room: [60, 70], house: [450, 750], sauna: 120, tub: 80, saunaAdd: 80, master: 60, breakfast: 9 };
const MAX = { stay: 16, party: 40, sauna: 8 }, BEDS = 16, ROOMS = 8;
// Какие ночи заняты. На настоящем сайте сюда приходят данные из календаря хозяина.
const isBusy = d => { const n = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5), w = Math.floor((n + 3) / 7), wd = d.getDay(); return wd === 5 || wd === 6 ? (w * 7 + 3) % 5 < 2 : (n * 13 + 5) % 17 < 2; };
const EXTRAS = { stay: ['breakfast', 'saunaAdd', 'tub'], party: ['saunaAdd', 'tub', 'master'], sauna: ['tub', 'master'] };
const TXT = {
  lv: { loc: 'lv-LV', wd: ['P', 'O', 'T', 'C', 'P', 'S', 'Sv'], prev: 'Iepriekšējais mēnesis', next: 'Nākamais mēnesis', busy: 'aizņemts', less: 'Mazāk viesu', more: 'Vairāk viesu', group: 'Ko plānojat',
    kind: { stay: ['Nakšņošana', 'istabas pa vienai'], party: ['Svinības', 'viss nams tikai jums'], sauna: ['Pirts vakars', '4 stundas, bez nakšņošanas'] },
    ex: { breakfast: 'Brokastis', saunaAdd: 'Pirts', tub: 'Kubls', master: 'Pirtnieks' }, pp: '€ par cilvēku dienā', hint: { a: 'Izvēlieties ierašanās dienu.', b: 'Tagad izvēlieties izbraukšanas dienu.', c: 'Lai mainītu, spiediet uz jaunas ierašanās dienas.', s: 'Izvēlieties dienu.' },
    nights: n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'nakts' : 'naktis'}`, rooms: n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'istaba' : 'istabas'}`, guests: n => `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'viesis' : 'viesi'}`, house: 'Viss nams', saunaL: 'Pirts, 4 stundas', beds: 'Gultasvietas ir 16 viesiem. Pārējiem ir vieta teltīm un kemperiem.', none: 'Izvēlieties datumus', total: 'Kopā',
    sent: 'Šis ir paraugs, tāpēc ziņa netika nosūtīta. Īstā vietnē saimnieki saņemtu šo:', alt: 'Sarkana koka māja ezera krastā',
    rows: [['Istaba diviem, darbdienas nakts', 'room', 0], ['Istaba diviem, brīvdienas nakts', 'room', 1], ['Viss nams, darbdienas nakts', 'house', 0], ['Viss nams, brīvdienas nakts', 'house', 1], ['Pirts vakars, 4 stundas', 'sauna'], ['Pirts nakšņotājiem', 'saunaAdd'], ['Kubls', 'tub'], ['Pirtnieks', 'master'], ['Brokastis vienam', 'breakfast']] },
  ru: { loc: 'ru-RU', wd: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], prev: 'Предыдущий месяц', next: 'Следующий месяц', busy: 'занято', less: 'Меньше гостей', more: 'Больше гостей', group: 'Что планируете',
    kind: { stay: ['Ночёвка', 'отдельные комнаты'], party: ['Праздник', 'весь дом только ваш'], sauna: ['Вечер в бане', '4 часа, без ночёвки'] },
    ex: { breakfast: 'Завтрак', saunaAdd: 'Баня', tub: 'Купель', master: 'Банщик' }, pp: '€ с человека в день', hint: { a: 'Выберите день заезда.', b: 'Теперь выберите день выезда.', c: 'Чтобы изменить, нажмите на новый день заезда.', s: 'Выберите день.' },
    nights: n => `${n} ${pl(n, 'ночь', 'ночи', 'ночей')}`, rooms: n => `${n} ${pl(n, 'комната', 'комнаты', 'комнат')}`, guests: n => `${n} ${pl(n, 'гость', 'гостя', 'гостей')}`, house: 'Весь дом', saunaL: 'Баня, 4 часа', beds: 'Кроватей хватает на 16 гостей. Остальным есть место для палаток и кемперов.', none: 'Выберите даты', total: 'Итого',
    sent: 'Это пример, поэтому сообщение не отправлено. На настоящем сайте хозяева получили бы вот что:', alt: 'Красный деревянный дом на берегу озера',
    rows: [['Комната на двоих, ночь в будни', 'room', 0], ['Комната на двоих, ночь в выходные', 'room', 1], ['Весь дом, ночь в будни', 'house', 0], ['Весь дом, ночь в выходные', 'house', 1], ['Вечер в бане, 4 часа', 'sauna'], ['Баня для ночующих', 'saunaAdd'], ['Купель', 'tub'], ['Банщик', 'master'], ['Завтрак на одного', 'breakfast']] },
  en: { loc: 'en-GB', wd: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], prev: 'Previous month', next: 'Next month', busy: 'booked', less: 'Fewer guests', more: 'More guests', group: 'What are you planning',
    kind: { stay: ['Overnight stay', 'separate rooms'], party: ['Celebration', 'the whole house for you'], sauna: ['Sauna evening', '4 hours, no overnight stay'] },
    ex: { breakfast: 'Breakfast', saunaAdd: 'Sauna', tub: 'Hot tub', master: 'Sauna master' }, pp: '€ per person a day', hint: { a: 'Pick your arrival day.', b: 'Now pick your departure day.', c: 'To change, click a new arrival day.', s: 'Pick a day.' },
    nights: n => `${n} ${n === 1 ? 'night' : 'nights'}`, rooms: n => `${n} ${n === 1 ? 'room' : 'rooms'}`, guests: n => `${n} ${n === 1 ? 'guest' : 'guests'}`, house: 'Whole house', saunaL: 'Sauna, 4 hours', beds: 'There are beds for 16 guests. Others can stay in tents or campers.', none: 'Pick your dates', total: 'Total',
    sent: 'This is a sample, so the message was not sent. On a real site the owners would receive this:', alt: 'Red wooden house on a lake shore',
    rows: [['Double room, weekday night', 'room', 0], ['Double room, weekend night', 'room', 1], ['Whole house, weekday night', 'house', 0], ['Whole house, weekend night', 'house', 1], ['Sauna evening, 4 hours', 'sauna'], ['Sauna for overnight guests', 'saunaAdd'], ['Hot tub', 'tub'], ['Sauna master', 'master'], ['Breakfast per person', 'breakfast']] }
};
function pl(n, a, b, c) { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c; }
