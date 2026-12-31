// Контакты на странице. С klikweb.lv форма уходит прямо на почту (тот же приёмник, что у формы KlikWeb), с других адресов открывает готовое письмо.
const CONTACT = { name: 'KlikWeb', email: 'info@klikweb.lv', phone: '' };
const FORM = /^(www\.)?klikweb\.lv$/.test(location.hostname) ? 'https://topbaltic.eu/klikweb-form' : '';
const FEE = 15, TRIAL = 30; // € в месяц и дней бесплатно; числа на странице берутся отсюда
// Придуманные цены для примера: хозяин заменяет их своими.
const DEF = { wd: 120, we: 180, inc: 6, max: 12, more: 15, min: 1, ex: [['', 80], ['', 80], ['', 30]] };
const pl = (n, a, b, c) => { const d = n % 10, h = n % 100; return d === 1 && h !== 11 ? a : d > 1 && d < 5 && (h < 12 || h > 14) ? b : c; };
const lv1 = (n, a, b) => n % 10 === 1 && n % 100 !== 11 ? a : b;
const TXT = {
  lv: { loc: 'lv-LV', wd: ['P', 'O', 'T', 'C', 'P', 'S', 'Sv'], prev: 'Iepriekšējais mēnesis', next: 'Nākamais mēnesis', busy: 'aizņemts', less: 'Mazāk viesu', more: 'Vairāk viesu', modes: 'Kalendāra režīms',
    ex: ['Pirts', 'Kubls', 'Vēla izbraukšana'], exn: i => `Papildu pakalpojums ${i}, nosaukums`, exp: i => `Papildu pakalpojums ${i}, cena eiro`,
    hint: { a: 'Izvēlieties ierašanās dienu.', b: 'Tagad izvēlieties izbraukšanas dienu.', c: 'Lai mainītu datumus, spiediet uz jaunas ierašanās dienas.', o: 'Spiediet uz naktīm, kuras jums jau ir aizņemtas. Vēlreiz spiežot, nakts atkal ir brīva.' },
    min: n => `Vismaz ${n} naktis. Izvēlieties vēlāku izbraukšanas dienu.`, nights: n => `${n} ${lv1(n, 'nakts', 'naktis')}`, guests: n => `${n} ${lv1(n, 'viesis', 'viesi')}`, extra: n => `Vēl ${n} ${lv1(n, 'viesis', 'viesi')}`, none: 'Izvēlieties datumus', total: 'Kopā', house: 'Māja',
    subj: 'Jauns pieteikums', wait: 'Šeit parādīsies pieteikums, kad būs izvēlēti datumi.', busyS: 'Sūtu…', okS: 'Pieteikums nosūtīts. Atbildēšu uz norādīto kontaktu.', fail: e => `Neizdevās nosūtīt. Nosūtiet šo tekstu uz ${e}:`, copy: 'Kopēt tekstu', done: 'Nokopēts', mail: 'Pieteikums kalendāram', nm: 'Vārds', site: 'Mājaslapa', same: 'Cenas nav ierakstītas (paraugā palika piemēra cenas).', pr: 'Manas cenas', wdl: 'Darbdienas nakts', wel: 'Brīvdienas nakts', incl: 'Cenā iekļauti viesi', moreL: 'Katrs nākamais viesis naktī', maxL: 'Viesu skaits, ne vairāk kā', minL: 'Mazākais nakšu skaits',
    off: 'Pieteikums ir gatavs, bet vēl nav nosūtīts. Nokopējiet šo tekstu un atsūtiet to kā atbildi uz manu e-pastu:', on: e => `Atvērsies jūsu e-pasta programma ar gatavu vēstuli. Ja tā neatveras, nosūtiet šo tekstu uz ${e}:`, alt: 'Sarkana koka māja ezera krastā, viesu nama paraugs' },
  ru: { loc: 'ru-RU', wd: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'], prev: 'Предыдущий месяц', next: 'Следующий месяц', busy: 'занято', less: 'Меньше гостей', more: 'Больше гостей', modes: 'Режим календаря',
    ex: ['Баня', 'Купель', 'Поздний выезд'], exn: i => `Дополнительная услуга ${i}, название`, exp: i => `Дополнительная услуга ${i}, цена в евро`,
    hint: { a: 'Выберите день заезда.', b: 'Теперь выберите день выезда.', c: 'Чтобы изменить даты, нажмите на новый день заезда.', o: 'Нажимайте на ночи, которые у вас уже заняты. Повторное нажатие снова делает ночь свободной.' },
    min: n => `Не меньше ${n} ночей. Выберите более поздний день выезда.`, nights: n => `${n} ${pl(n, 'ночь', 'ночи', 'ночей')}`, guests: n => `${n} ${pl(n, 'гость', 'гостя', 'гостей')}`, extra: n => `Ещё ${n} ${pl(n, 'гость', 'гостя', 'гостей')}`, none: 'Выберите даты', total: 'Итого', house: 'Дом',
    subj: 'Новая заявка', wait: 'Здесь появится заявка, когда будут выбраны даты.', busyS: 'Отправляю…', okS: 'Заявка отправлена. Отвечу на указанный контакт.', fail: e => `Не получилось отправить. Пришлите этот текст на ${e}:`, copy: 'Скопировать текст', done: 'Скопировано', mail: 'Заявка на календарь', nm: 'Имя', site: 'Сайт', same: 'Цены не вписаны (в примере остались образцы).', pr: 'Мои цены', wdl: 'Ночь в будни', wel: 'Ночь в выходные', incl: 'Гостей входит в цену', moreL: 'Каждый следующий гость за ночь', maxL: 'Гостей не больше', minL: 'Ночей не меньше',
    off: 'Заявка готова, но ещё не отправлена. Скопируйте этот текст и пришлите его в ответ на моё письмо:', on: e => `Откроется ваша почта с готовым письмом. Если она не открылась, отправьте этот текст на ${e}:`, alt: 'Красный деревянный дом на берегу озера, пример гостевого дома' }
};
