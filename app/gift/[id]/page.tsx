"use client";

import { CSSProperties, FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";

type Lang = "uz" | "ru";
type Theme = "dark" | "light";

type GiftOption = {
  _id: string;
  title: string;
  description?: string;
  price?: number;
};

type PublicGift = {
  request: {
    publicId: string;
    employeeName: string;
    birthday?: string;
    budget: number;
    status: string;
  };
  options: GiftOption[];
  alreadyResponded: boolean;
};

type Countdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

const copy = {
  uz: {
    loading: "Yuklanmoqda...",
    notFound: "Link topilmadi",
    notFoundCopy: "Bu sovg'a linki mavjud emas yoki o'chirilgan.",
    kicker: "Verifix’dan tug'ilgan kun sovg'asi",
    greeting: "Siz uchun sovg'a tayyorlayapmiz",
    heroCopy:
      "Quyidagi variantlardan birini tanlang yoki o'zingiz xohlagan wishlistni yozing.",
    budget: "Budjet",
    choose: "Variant tanlash",
    wishlist: "Wishlist",
    wishlistLabel: "O'zingiz xohlagan sovg'ani yozing",
    wishlistPlaceholder: "Masalan: naushnik, kitob, marketplace sertifikati...",
    selectError: "Iltimos, bitta variant tanlang.",
    wishlistError: "Iltimos, wishlist yozing.",
    submitError: "Javob yuborilmadi. Link oldin ishlatilgan bo'lishi mumkin.",
    sending: "Yuborilmoqda...",
    submit: "Javobni yuborish",
    already: "Javob allaqachon qabul qilingan",
    thanks: "Rahmat, javob qabul qilindi!",
    successCopy: "HR jamoasi tanlovingizni ko'radi va sovg'ani tayyorlaydi.",
    countdownTitle: "Tug'ilgan kungacha qolgan vaqt",
    days: "kun",
    hours: "soat",
    minutes: "daqiqa",
    seconds: "soniya",
    language: "Til",
    theme: "Mode",
    dark: "Dark",
    light: "Light"
  },
  ru: {
    loading: "Загрузка...",
    notFound: "Ссылка не найдена",
    notFoundCopy: "Эта ссылка на подарок не существует или была удалена.",
    kicker: "Подарок на день рождения от Verifix",
    greeting: "Мы готовим подарок специально для вас",
    heroCopy:
      "Выберите один из вариантов ниже или напишите собственный wishlist.",
    budget: "Бюджет",
    choose: "Выбрать вариант",
    wishlist: "Wishlist",
    wishlistLabel: "Напишите желаемый подарок",
    wishlistPlaceholder: "Например: наушники, книга, сертификат маркетплейса...",
    selectError: "Пожалуйста, выберите один вариант.",
    wishlistError: "Пожалуйста, напишите wishlist.",
    submitError: "Ответ не отправлен. Возможно, ссылка уже была использована.",
    sending: "Отправляем...",
    submit: "Отправить ответ",
    already: "Ответ уже принят",
    thanks: "Спасибо, ответ принят!",
    successCopy: "HR-команда увидит ваш выбор и подготовит подарок.",
    countdownTitle: "До дня рождения осталось",
    days: "дней",
    hours: "часов",
    minutes: "минут",
    seconds: "секунд",
    language: "Язык",
    theme: "Тема",
    dark: "Dark",
    light: "Light"
  }
};

function formatMoney(value: number | undefined, lang: Lang) {
  const locale = lang === "ru" ? "ru-RU" : "uz-UZ";
  const suffix = lang === "ru" ? " сум" : " so'm";
  return new Intl.NumberFormat(locale).format(value || 0) + suffix;
}

function getCountdown(birthday?: string): Countdown | null {
  if (!birthday) return null;

  const parts = birthday.split("-").map(Number);
  if (parts.length < 3 || parts.some(Number.isNaN)) return null;

  const now = new Date();
  const [, month, day] = parts;
  let nextBirthday = new Date(
    now.getFullYear(),
    month - 1,
    day,
    0,
    0,
    0,
    0
  );

  if (nextBirthday.getTime() <= now.getTime()) {
    nextBirthday = new Date(
      now.getFullYear() + 1,
      month - 1,
      day,
      0,
      0,
      0,
      0
    );
  }

  const diff = Math.max(0, nextBirthday.getTime() - now.getTime());
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff % 86_400_000) / 3_600_000);
  const minutes = Math.floor((diff % 3_600_000) / 60_000);
  const seconds = Math.floor((diff % 60_000) / 1000);

  return { days, hours, minutes, seconds };
}

export default function GiftPage() {
  const params = useParams<{ id: string }>();
  const [lang, setLang] = useState<Lang>("uz");
  const [theme, setTheme] = useState<Theme>("dark");
  const t = copy[lang];

  const [data, setData] = useState<PublicGift | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [mode, setMode] = useState<"option" | "wishlist">("option");
  const [selected, setSelected] = useState("");
  const [wishlist, setWishlist] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState<Countdown | null>(null);

  useEffect(() => {
    const savedLang = window.localStorage.getItem("verifix-lang");
    const savedTheme = window.localStorage.getItem("verifix-theme");
    if (savedLang === "uz" || savedLang === "ru") setLang(savedLang);
    if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme);
  }, []);

  useEffect(() => {
    window.localStorage.setItem("verifix-lang", lang);
    window.localStorage.setItem("verifix-theme", theme);
  }, [lang, theme]);

  useEffect(() => {
    fetch(`/api/gift/${params.id}`)
      .then(async (response) => {
        if (!response.ok) {
          setNotFound(true);
          return;
        }
        const payload = (await response.json()) as PublicGift;
        setData(payload);
        setMode(payload.options.length ? "option" : "wishlist");
      })
      .catch(() => setNotFound(true));
  }, [params.id]);

  useEffect(() => {
    if (!data?.request.birthday || (!done && !data.alreadyResponded)) {
      setCountdown(null);
      return;
    }

    const tick = () => setCountdown(getCountdown(data.request.birthday));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [data?.request.birthday, data?.alreadyResponded, done]);

  function toggleLang() {
    setLang((current) => (current === "uz" ? "ru" : "uz"));
  }

  function toggleTheme() {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const payload =
      mode === "option"
        ? { choiceType: "option", chosenOptionId: selected }
        : { choiceType: "wishlist", wishlist };

    if (mode === "option" && !selected) {
      setError(t.selectError);
      return;
    }

    if (mode === "wishlist" && !wishlist.trim()) {
      setError(t.wishlistError);
      return;
    }

    setBusy(true);
    const response = await fetch(`/api/gift/${params.id}/respond`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    setBusy(false);

    if (!response.ok) {
      setError(t.submitError);
      return;
    }

    setDone(true);
  }

  const controls = (
    <div className="switch-row gift-switches" aria-label="Display controls">
      <button className="pill-button" type="button" onClick={toggleLang}>
        <span>{t.language}</span>
        <strong>{lang.toUpperCase()}</strong>
      </button>
      <button className="pill-button" type="button" onClick={toggleTheme}>
        <span>{t.theme}</span>
        <strong>{theme === "dark" ? t.dark : t.light}</strong>
      </button>
    </div>
  );

  if (notFound) {
    return (
      <main className={`gift-wrap ${theme}`}>
        <div className="gift-card">
          {controls}
          <h1 className="panel-title">{t.notFound}</h1>
          <p className="panel-copy">{t.notFoundCopy}</p>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className={`gift-wrap ${theme}`}>
        <div className="gift-card">
          {controls}
          {t.loading}
        </div>
      </main>
    );
  }

  const disabled = data.alreadyResponded || done;
  const showCelebration = done;
  const countdownItems = countdown
    ? [
        { label: t.days, value: countdown.days },
        { label: t.hours, value: countdown.hours },
        { label: t.minutes, value: countdown.minutes },
        { label: t.seconds, value: countdown.seconds }
      ]
    : [];

  return (
    <main className={`gift-page ${theme}`}>
      {showCelebration ? (
        <div className="celebration-layer" aria-hidden="true">
          {Array.from({ length: 36 }).map((_, index) => (
            <span
              className="confetti-piece"
              key={`confetti-${index}`}
              style={
                {
                  "--x": `${(index * 37) % 100}%`,
                  "--delay": `${(index % 12) * 0.12}s`,
                  "--duration": `${2.8 + (index % 5) * 0.38}s`,
                  "--spin": `${index % 2 === 0 ? 1 : -1}`
                } as CSSProperties
              }
            />
          ))}
          {Array.from({ length: 7 }).map((_, index) => (
            <span
              className="firework"
              key={`firework-${index}`}
              style={
                {
                  "--fx": `${12 + ((index * 14) % 76)}%`,
                  "--fy": `${18 + ((index * 19) % 38)}%`,
                  "--delay": `${index * 0.38}s`
                } as CSSProperties
              }
            />
          ))}
        </div>
      ) : null}

      <section className="gift-hero">
        <div className="gift-hero-inner">
          <div className="gift-nav">
            <div className="brand">
              <div className="brand-mark brand-logo">
                <img src="https://app.verifix.com/assets/img/logo.png" alt="Verifix" />
              </div>
              <div>
                <div className="brand-title">Verifix Gifts</div>
                <div className="brand-subtitle">{t.kicker}</div>
              </div>
            </div>
            {controls}
          </div>

          <div className="gift-hero-grid">
            <div>
              <div className="gift-kicker">{t.greeting}</div>
              <h1 className="gift-title">{data.request.employeeName}</h1>
              <p className="gift-copy">
                {t.heroCopy} {t.budget}:{" "}
                <strong>{formatMoney(data.request.budget, lang)}</strong>.
              </p>
            </div>
            <div className="hero-gift hero-gift-large" aria-hidden="true">
              <div className="gift-lid" />
              <div className="gift-bow" />
              <div className="gift-box-shape" />
            </div>
          </div>
        </div>
      </section>

      <section className="gift-content">
        <div className="gift-card">
          {disabled ? (
            <div className="success">
              <div className="success-mark">✓</div>
              <h2 className="panel-title">{data.alreadyResponded ? t.already : t.thanks}</h2>
              <p className="panel-copy">{t.successCopy}</p>
              {countdownItems.length ? (
                <div className="countdown-panel">
                  <div className="countdown-title">{t.countdownTitle}</div>
                  <div className="countdown-grid">
                    {countdownItems.map((item) => (
                      <div className="countdown-unit" key={item.label}>
                        <strong>
                          {item.value < 10 && item.label !== t.days
                            ? `0${item.value}`
                            : item.value}
                        </strong>
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            <form onSubmit={submit}>
              {data.options.length ? (
                <div className="gift-tabs">
                  <button
                    type="button"
                    className={`gift-tab ${mode === "option" ? "active" : ""}`}
                    onClick={() => setMode("option")}
                  >
                    {t.choose}
                  </button>
                  <button
                    type="button"
                    className={`gift-tab ${mode === "wishlist" ? "active" : ""}`}
                    onClick={() => setMode("wishlist")}
                  >
                    {t.wishlist}
                  </button>
                </div>
              ) : null}

              {mode === "option" ? (
                <div className="choice-list">
                  {data.options.map((option) => (
                    <button
                      type="button"
                      className={`choice-card ${selected === option._id ? "selected" : ""}`}
                      key={option._id}
                      onClick={() => setSelected(option._id)}
                    >
                      <span className="radio" />
                      <span className="choice-body">
                        <span className="choice-title">{option.title}</span>
                        {option.description ? (
                          <span className="choice-desc">{option.description}</span>
                        ) : null}
                      </span>
                      <span className="price">{formatMoney(option.price, lang)}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="field">
                  <label>{t.wishlistLabel}</label>
                  <textarea
                    className="textarea"
                    value={wishlist}
                    onChange={(event) => setWishlist(event.target.value)}
                    placeholder={t.wishlistPlaceholder}
                  />
                </div>
              )}

              {error ? <p className="error">{error}</p> : null}
              <button className="button full gift-submit" disabled={busy}>
                {busy ? t.sending : t.submit}
              </button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
