import { createContext, ReactNode, useCallback, useContext, useMemo, useState } from 'react';

export type Lang = 'kk' | 'ru';

const kk = {
  'app.name': 'Local Market', 'app.tagline': 'Жақын маңдағы тауарлар',
  'nav.home': 'Басты бет', 'nav.favorites': 'Таңдаулылар', 'nav.chats': 'Хабарламалар', 'nav.profile': 'Профиль', 'nav.add': 'Жариялау', 'nav.login': 'Кіру',
  'home.search': 'Тауар іздеу…', 'home.all': 'Барлығы',
  'sort.nearest': 'Ең жақын', 'sort.new': 'Жаңалары', 'sort.price_asc': 'Арзандары', 'sort.price_desc': 'Қымбаттары',
  'radius.label': 'Радиус', 'radius.all': 'Барлығы',
  'loc.enable': 'Орнымды анықтау', 'loc.loading': 'Орын анықталуда…', 'loc.gps': 'GPS бойынша', 'loc.city': 'Қала бойынша', 'loc.profile': 'Профиль бойынша',
  'loc.denied': 'Геолокацияға рұқсат жоқ. Қаланы таңдаңыз.', 'loc.chooseCity': 'Қаланы таңдаңыз', 'loc.hint': 'Қашықтықты көру үшін орныңызды көрсетіңіз',
  'list.empty': 'Ештеңе табылмады', 'list.more': 'Көбірек көрсету', 'list.found': 'Табылды: {n}',
  'cat.electronics': 'Электроника', 'cat.fashion': 'Киім', 'cat.home': 'Үй және бақ', 'cat.auto': 'Көлік', 'cat.kids': 'Балаларға', 'cat.sport': 'Спорт', 'cat.books': 'Кітаптар', 'cat.other': 'Басқа',
  'cond.NEW': 'Жаңа', 'cond.LIKE_NEW': 'Жаңадай', 'cond.GOOD': 'Жақсы', 'cond.FAIR': 'Қанағаттанарлық',
  'status.ACTIVE': 'Белсенді', 'status.SOLD': 'Сатылды',
  'd.write': 'Сатушыға жазу', 'd.seller': 'Сатушы', 'd.condition': 'Жағдайы', 'd.category': 'Санат', 'd.description': 'Сипаттамасы', 'd.noDescription': 'Сипаттама көрсетілмеген',
  'd.ownerHint': 'Бұл сіздің хабарландыруыңыз', 'd.noPhoto': 'Фото жоқ', 'd.soldBanner': 'Бұл тауар сатылды', 'd.published': 'Жарияланған',
  'a.edit': 'Өңдеу', 'a.delete': 'Жою', 'a.markSold': 'Сатылды деп белгілеу', 'a.reactivate': 'Қайта сатылымға шығару', 'a.confirmDelete': 'Хабарландыруды жою керек пе?',
  'a.save': 'Сақтау', 'a.publish': 'Жариялау', 'a.cancel': 'Бас тарту', 'a.close': 'Жабу', 'a.send': 'Жіберу', 'a.retry': 'Қайталау',
  'form.newTitle': 'Жаңа хабарландыру', 'form.editTitle': 'Хабарландыруды өңдеу', 'form.title': 'Атауы', 'form.description': 'Сипаттамасы', 'form.price': 'Бағасы, ₸',
  'form.category': 'Санат', 'form.condition': 'Жағдайы', 'form.photos': 'Фото', 'form.camera': 'Камера', 'form.gallery': 'Галерея',
  'form.photosHint': 'Фото фонда жүктеледі — қолданбаны пайдалануды жалғастыра аласыз', 'form.location': 'Орналасқан жері', 'form.useGps': 'Менің орным (GPS)',
  'form.pickCity': 'Қаланы таңдау', 'form.locationSet': 'Орын белгіленді', 'form.locationMissing': 'Тауардың орнын көрсетіңіз', 'form.removePhoto': 'Фотоны алып тастау',
  'form.photoLimit': 'Ең көбі {n} фото', 'form.cameraTake': 'Түсіру', 'form.cameraError': 'Камераға қол жеткізу мүмкін емес', 'form.existing': 'Жүктелген фото',
  'up.title': 'Фото жүктелуде', 'up.done': 'Дайын', 'up.error': 'Қате', 'up.queued': 'Кезекте',
  'fav.title': 'Таңдаулылар', 'fav.empty': 'Таңдаулылар тізімі бос',
  'chat.title': 'Хабарламалар', 'chat.empty': 'Диалогтар әзірге жоқ', 'chat.placeholder': 'Хабарлама жазыңыз…', 'chat.read': 'Оқылды', 'chat.start': 'Сатушыға бірінші болып жазыңыз', 'chat.you': 'Сіз',
  'prof.title': 'Профиль', 'prof.myListings': 'Менің хабарландыруларым', 'prof.noListings': 'Әзірге хабарландыру жоқ', 'prof.logout': 'Шығу', 'prof.edit': 'Деректерді өзгерту',
  'prof.saved': 'Сақталды', 'prof.location': 'Сіздің орныңыз', 'prof.updateLoc': 'Орынды GPS бойынша жаңарту',
  'auth.login': 'Кіру', 'auth.register': 'Тіркелу', 'auth.firstName': 'Аты', 'auth.lastName': 'Тегі', 'auth.phone': 'Телефон', 'auth.email': 'Email', 'auth.password': 'Құпиясөз',
  'auth.passwordHint': 'Кемінде 8 таңба', 'auth.city': 'Қала', 'auth.noAccount': 'Тіркелгіңіз жоқ па?', 'auth.haveAccount': 'Аккаунтыңыз бар ма?', 'auth.loginRequired': 'Жалғастыру үшін жүйеге кіріңіз',
  'common.loading': 'Жүктелуде…',
  'err.INVALID_CREDENTIALS': 'Email немесе құпиясөз қате', 'err.EMAIL_TAKEN': 'Бұл email бұрыннан тіркелген', 'err.UNAUTHORIZED': 'Сессия аяқталды, қайта кіріңіз',
  'err.FORBIDDEN': 'Рұқсат жоқ', 'err.NOT_FOUND': 'Табылмады', 'err.VALIDATION': 'Өрістерді тексеріңіз', 'err.NETWORK': 'Серверге қосылу мүмкін емес',
  'err.TOO_MANY_ATTEMPTS': 'Тым көп әрекет. Бір минуттан кейін қайталаңыз', 'err.UNSUPPORTED_FILE_TYPE': 'Файл түрі қолдау таппайды (JPEG, PNG, WebP)',
  'err.FILE_TOO_LARGE': 'Файл тым үлкен', 'err.TOO_MANY_IMAGES': 'Фото саны шектен асты', 'err.OWN_LISTING': 'Өз хабарландыруыңызға жазуға болмайды',
  'err.GPS_DENIED': 'Геолокацияға рұқсат берілмеген', 'err.GPS_UNAVAILABLE': 'Орынды анықтау мүмкін емес', 'err.GENERIC': 'Қате орын алды',
};

type Key = keyof typeof kk;

const ru: Record<Key, string> = {
  'app.name': 'Local Market', 'app.tagline': 'Товары рядом с вами',
  'nav.home': 'Главная', 'nav.favorites': 'Избранное', 'nav.chats': 'Сообщения', 'nav.profile': 'Профиль', 'nav.add': 'Разместить', 'nav.login': 'Войти',
  'home.search': 'Поиск товаров…', 'home.all': 'Все',
  'sort.nearest': 'Ближайшие', 'sort.new': 'Новые', 'sort.price_asc': 'Сначала дешёвые', 'sort.price_desc': 'Сначала дорогие',
  'radius.label': 'Радиус', 'radius.all': 'Все',
  'loc.enable': 'Определить местоположение', 'loc.loading': 'Определяем местоположение…', 'loc.gps': 'По GPS', 'loc.city': 'По городу', 'loc.profile': 'По профилю',
  'loc.denied': 'Нет доступа к геолокации. Выберите город.', 'loc.chooseCity': 'Выберите город', 'loc.hint': 'Укажите местоположение, чтобы видеть расстояние',
  'list.empty': 'Ничего не найдено', 'list.more': 'Показать ещё', 'list.found': 'Найдено: {n}',
  'cat.electronics': 'Электроника', 'cat.fashion': 'Одежда', 'cat.home': 'Дом и сад', 'cat.auto': 'Авто', 'cat.kids': 'Детям', 'cat.sport': 'Спорт', 'cat.books': 'Книги', 'cat.other': 'Другое',
  'cond.NEW': 'Новое', 'cond.LIKE_NEW': 'Как новое', 'cond.GOOD': 'Хорошее', 'cond.FAIR': 'Удовлетворительное',
  'status.ACTIVE': 'Активно', 'status.SOLD': 'Продано',
  'd.write': 'Написать продавцу', 'd.seller': 'Продавец', 'd.condition': 'Состояние', 'd.category': 'Категория', 'd.description': 'Описание', 'd.noDescription': 'Описание не указано',
  'd.ownerHint': 'Это ваше объявление', 'd.noPhoto': 'Нет фото', 'd.soldBanner': 'Этот товар продан', 'd.published': 'Опубликовано',
  'a.edit': 'Изменить', 'a.delete': 'Удалить', 'a.markSold': 'Отметить проданным', 'a.reactivate': 'Вернуть в продажу', 'a.confirmDelete': 'Удалить объявление?',
  'a.save': 'Сохранить', 'a.publish': 'Опубликовать', 'a.cancel': 'Отмена', 'a.close': 'Закрыть', 'a.send': 'Отправить', 'a.retry': 'Повторить',
  'form.newTitle': 'Новое объявление', 'form.editTitle': 'Редактирование', 'form.title': 'Название', 'form.description': 'Описание', 'form.price': 'Цена, ₸',
  'form.category': 'Категория', 'form.condition': 'Состояние', 'form.photos': 'Фото', 'form.camera': 'Камера', 'form.gallery': 'Галерея',
  'form.photosHint': 'Фото загрузятся в фоне — можно продолжать пользоваться приложением', 'form.location': 'Местоположение товара', 'form.useGps': 'Моё местоположение (GPS)',
  'form.pickCity': 'Выбрать город', 'form.locationSet': 'Точка задана', 'form.locationMissing': 'Укажите местоположение товара', 'form.removePhoto': 'Убрать фото',
  'form.photoLimit': 'Максимум {n} фото', 'form.cameraTake': 'Снять', 'form.cameraError': 'Нет доступа к камере', 'form.existing': 'Загруженные фото',
  'up.title': 'Загрузка фото', 'up.done': 'Готово', 'up.error': 'Ошибка', 'up.queued': 'В очереди',
  'fav.title': 'Избранное', 'fav.empty': 'В избранном пока пусто',
  'chat.title': 'Сообщения', 'chat.empty': 'Диалогов пока нет', 'chat.placeholder': 'Напишите сообщение…', 'chat.read': 'Прочитано', 'chat.start': 'Напишите продавцу первым', 'chat.you': 'Вы',
  'prof.title': 'Профиль', 'prof.myListings': 'Мои объявления', 'prof.noListings': 'Пока нет объявлений', 'prof.logout': 'Выйти', 'prof.edit': 'Изменить данные',
  'prof.saved': 'Сохранено', 'prof.location': 'Ваше местоположение', 'prof.updateLoc': 'Обновить по GPS',
  'auth.login': 'Вход', 'auth.register': 'Регистрация', 'auth.firstName': 'Имя', 'auth.lastName': 'Фамилия', 'auth.phone': 'Телефон', 'auth.email': 'Email', 'auth.password': 'Пароль',
  'auth.passwordHint': 'Минимум 8 символов', 'auth.city': 'Город', 'auth.noAccount': 'Нет аккаунта?', 'auth.haveAccount': 'Уже есть аккаунт?', 'auth.loginRequired': 'Войдите, чтобы продолжить',
  'common.loading': 'Загрузка…',
  'err.INVALID_CREDENTIALS': 'Неверный email или пароль', 'err.EMAIL_TAKEN': 'Этот email уже зарегистрирован', 'err.UNAUTHORIZED': 'Сессия истекла, войдите снова',
  'err.FORBIDDEN': 'Недостаточно прав', 'err.NOT_FOUND': 'Не найдено', 'err.VALIDATION': 'Проверьте поля формы', 'err.NETWORK': 'Нет связи с сервером',
  'err.TOO_MANY_ATTEMPTS': 'Слишком много попыток. Повторите через минуту', 'err.UNSUPPORTED_FILE_TYPE': 'Тип файла не поддерживается (JPEG, PNG, WebP)',
  'err.FILE_TOO_LARGE': 'Файл слишком большой', 'err.TOO_MANY_IMAGES': 'Достигнут лимит фото', 'err.OWN_LISTING': 'Нельзя писать самому себе',
  'err.GPS_DENIED': 'Нет разрешения на геолокацию', 'err.GPS_UNAVAILABLE': 'Не удалось определить позицию', 'err.GENERIC': 'Произошла ошибка',
};

const dict: Record<Lang, Record<Key, string>> = { kk, ru };
export type TKey = Key;
export type TFn = (key: Key, vars?: Record<string, string | number>) => string;
interface Ctx { lang: Lang; setLang: (l: Lang) => void; t: TFn }
const I18nContext = createContext<Ctx | null>(null);

const stored = (): Lang => { try { const v = localStorage.getItem('lm_lang'); if (v === 'kk' || v === 'ru') return v; } catch { /* ignore */ } return 'kk'; };

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(stored);
  const setLang = useCallback((l: Lang) => { setLangState(l); try { localStorage.setItem('lm_lang', l); } catch { /* ignore */ } document.documentElement.lang = l; }, []);
  const t = useCallback<TFn>((key, vars) => {
    let s = dict[lang][key] ?? dict.kk[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(String(v));
    return s;
  }, [lang]);
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): Ctx {
  const c = useContext(I18nContext);
  if (!c) throw new Error('I18nProvider missing');
  return c;
}

export function errorText(t: TFn, e: unknown): string {
  const code = (e as { code?: string })?.code ?? '';
  const key = `err.${code}` as Key;
  return t(key in kk ? key : 'err.GENERIC');
}
