"use client";

import { FormEvent, useEffect, useState } from "react";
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

  return (
    <main className={`gift-page ${theme}`}>
      <section className="gift-hero">
        <div className="gift-hero-inner">
          <div className="gift-nav">
            <div className="brand">
              <div className="brand-mark">V</div>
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
