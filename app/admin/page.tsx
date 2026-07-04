"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

type Lang = "uz" | "ru";
type Theme = "dark" | "light";

type GiftOption = {
  _id: string;
  title: string;
  description?: string;
  price?: number;
};

type GiftRequest = {
  _id: string;
  publicId: string;
  employeeName: string;
  birthday?: string;
  budget: number;
  status: "pending" | "responded" | "archived";
  options: GiftOption[];
  response?: {
    choiceType: "option" | "wishlist";
    chosenOptionId?: string;
    wishlist?: string;
    respondedAt: string;
  };
  createdAt: string;
};

type DraftOption = {
  title: string;
  description: string;
  price: string;
};

const emptyOption: DraftOption = { title: "", description: "", price: "" };

const copy = {
  uz: {
    loading: "Yuklanmoqda...",
    adminPanel: "Admin panel",
    subtitle: "HR sovg'a boshqaruvi",
    email: "Email",
    password: "Parol",
    login: "Kirish",
    logout: "Chiqish",
    loginError: "Email yoki parol noto'g'ri.",
    createError:
      "So'rov yaratilmadi. Vercel environment variables yoki MongoDB ulanishini tekshiring.",
    missingEnv:
      "Vercel'da MongoDB env topilmadi yoki deployment envsiz ishlayapti. Redeploy qiling.",
    mongoAuthFailed: "MongoDB user yoki password noto'g'ri.",
    mongoNetworkFailed:
      "MongoDB Atlas Network Access Vercel serverini bloklayapti. 0.0.0.0/0 qo'shing.",
    mongoDnsFailed: "MongoDB connection string hosti topilmadi. MONGODB_URI ni tekshiring.",
    heroTitle: "Sovg'a tanlovini chiroyli boshqaring",
    heroCopy:
      "Xodim uchun maxsus link yarating, javobini real database orqali saqlang va HR panelda hammasini ko'ring.",
    newRequest: "Yangi sovg'a so'rovi",
    newRequestCopy:
      "Variantlar kiriting yoki xodimga wishlist yozish imkonini qoldiring.",
    employeeName: "Xodim ismi",
    employeePlaceholder: "Guzal Karimova",
    birthday: "Tug'ilgan kun",
    budget: "Budjet",
    giftOptions: "Sovg'a variantlari",
    option: "Variant",
    remove: "O'chirish",
    title: "Nomi",
    titlePlaceholder: "AirPods, kitob, sertifikat...",
    price: "Narx",
    note: "Izoh",
    notePlaceholder: "Qisqa tavsif",
    addOption: "Variant qo'shish",
    createLink: "Link yaratish",
    refresh: "Yangilash",
    requestsTitle: "So'rovlar",
    requestsCopy: "Yaratilgan linklar, javoblar va wishlistlar shu yerda.",
    total: "Jami",
    pending: "Kutilmoqda",
    responded: "Javob berdi",
    noDate: "Sana kiritilmagan",
    options: "Variantlar",
    onlyWishlist: "Faqat wishlist",
    response: "Javob",
    selectedOption: "Tanlangan variant",
    copied: "Nusxalandi",
    copyLink: "Copy",
    deleteConfirm: "Bu so'rovni o'chirasizmi?",
    empty: "Hali so'rov yo'q. Birinchi sovg'a linkini yarating.",
    language: "Til",
    theme: "Mode",
    dark: "Dark",
    light: "Light"
  },
  ru: {
    loading: "Загрузка...",
    adminPanel: "Админ-панель",
    subtitle: "HR управление подарками",
    email: "Email",
    password: "Пароль",
    login: "Войти",
    logout: "Выйти",
    loginError: "Неверный email или пароль.",
    createError:
      "Заявка не создана. Проверьте environment variables в Vercel или подключение MongoDB.",
    missingEnv:
      "MongoDB env не найден в Vercel или текущий deployment запущен без env. Сделайте redeploy.",
    mongoAuthFailed: "Неверный MongoDB user или password.",
    mongoNetworkFailed:
      "MongoDB Atlas Network Access блокирует сервер Vercel. Добавьте 0.0.0.0/0.",
    mongoDnsFailed: "Хост MongoDB connection string не найден. Проверьте MONGODB_URI.",
    heroTitle: "Управляйте выбором подарков красиво",
    heroCopy:
      "Создавайте персональные ссылки, сохраняйте ответы в реальной базе и контролируйте всё в HR-панели.",
    newRequest: "Новая заявка на подарок",
    newRequestCopy:
      "Добавьте варианты подарков или оставьте сотруднику возможность написать wishlist.",
    employeeName: "Имя сотрудника",
    employeePlaceholder: "Гузаль Каримова",
    birthday: "День рождения",
    budget: "Бюджет",
    giftOptions: "Варианты подарков",
    option: "Вариант",
    remove: "Удалить",
    title: "Название",
    titlePlaceholder: "AirPods, книга, сертификат...",
    price: "Цена",
    note: "Описание",
    notePlaceholder: "Краткое описание",
    addOption: "Добавить вариант",
    createLink: "Создать ссылку",
    refresh: "Обновить",
    requestsTitle: "Заявки",
    requestsCopy: "Созданные ссылки, ответы и wishlist отображаются здесь.",
    total: "Всего",
    pending: "Ожидают",
    responded: "Ответили",
    noDate: "Дата не указана",
    options: "Варианты",
    onlyWishlist: "Только wishlist",
    response: "Ответ",
    selectedOption: "Выбранный вариант",
    copied: "Скопировано",
    copyLink: "Copy",
    deleteConfirm: "Удалить эту заявку?",
    empty: "Заявок пока нет. Создайте первую ссылку для подарка.",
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

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function AdminPage() {
  const [lang, setLang] = useState<Lang>("uz");
  const [theme, setTheme] = useState<Theme>("dark");
  const t = copy[lang];

  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [formError, setFormError] = useState("");
  const [requests, setRequests] = useState<GiftRequest[]>([]);
  const [employeeName, setEmployeeName] = useState("");
  const [birthday, setBirthday] = useState("");
  const [budget, setBudget] = useState("300000");
  const [options, setOptions] = useState<DraftOption[]>([{ ...emptyOption }]);
  const [busy, setBusy] = useState(false);
  const [copiedId, setCopiedId] = useState("");

  const stats = useMemo(() => {
    const responded = requests.filter((item) => item.status === "responded").length;
    return {
      total: requests.length,
      pending: requests.length - responded,
      responded
    };
  }, [requests]);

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

  async function loadRequests() {
    const response = await fetch("/api/admin/requests");
    if (response.status === 401) {
      setAuthenticated(false);
      return;
    }
    const data = await response.json();
    setRequests(data.requests || []);
    setAuthenticated(true);
  }

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data) => {
        setAuthenticated(Boolean(data.authenticated));
        if (data.authenticated) loadRequests();
      })
      .catch(() => setAuthenticated(false));
  }, []);

  function toggleLang() {
    setLang((current) => (current === "uz" ? "ru" : "uz"));
  }

  function toggleTheme() {
    setTheme((current) => (current === "dark" ? "light" : "dark"));
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginError("");
    setBusy(true);

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    setBusy(false);
    if (!response.ok) {
      setLoginError(t.loginError);
      return;
    }

    setAuthenticated(true);
    await loadRequests();
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuthenticated(false);
    setRequests([]);
  }

  function updateOption(index: number, patch: Partial<DraftOption>) {
    setOptions((current) =>
      current.map((option, optionIndex) =>
        optionIndex === index ? { ...option, ...patch } : option
      )
    );
  }

  function removeOption(index: number) {
    setOptions((current) => current.filter((_, optionIndex) => optionIndex !== index));
  }

  async function createRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!employeeName.trim()) return;

    setFormError("");
    setBusy(true);
    const response = await fetch("/api/admin/requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        employeeName,
        birthday,
        budget: Number(budget) || 300000,
        options: options
          .filter((option) => option.title.trim())
          .map((option) => ({
            title: option.title,
            description: option.description,
            price: Number(option.price) || 0
          }))
      })
    });
    setBusy(false);

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      if (data?.error === "database_unavailable") {
        const diagnostics = await fetch("/api/admin/diagnostics")
          .then((res) => res.json())
          .catch(() => null);

        if (diagnostics?.error === "missing_mongodb_uri") setFormError(t.missingEnv);
        else if (diagnostics?.error === "mongo_auth_failed") setFormError(t.mongoAuthFailed);
        else if (diagnostics?.error === "mongo_network_failed") setFormError(t.mongoNetworkFailed);
        else if (diagnostics?.error === "mongo_dns_failed") setFormError(t.mongoDnsFailed);
        else setFormError(t.createError);
      } else {
        setFormError("Request failed.");
      }
      return;
    }

    setEmployeeName("");
    setBirthday("");
    setBudget("300000");
    setOptions([{ ...emptyOption }]);
    await loadRequests();
  }

  async function deleteRequest(publicId: string) {
    const confirmed = window.confirm(t.deleteConfirm);
    if (!confirmed) return;

    await fetch(`/api/admin/requests/${publicId}`, { method: "DELETE" });
    await loadRequests();
  }

  async function copyGiftLink(publicId: string) {
    const origin = window.location.origin;
    await navigator.clipboard.writeText(`${origin}/gift/${publicId}`);
    setCopiedId(publicId);
    window.setTimeout(() => setCopiedId(""), 1800);
  }

  const controls = (
    <div className="switch-row" aria-label="Display controls">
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

  if (authenticated === null) {
    return (
      <main className={`login-wrap ${theme}`}>
        <div className="login-card">{t.loading}</div>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className={`login-wrap ${theme}`}>
        <form className="login-card login-premium" onSubmit={login}>
          <div className="login-top">
            <div className="brand">
              <div className="brand-mark">V</div>
              <div>
                <div className="brand-title">Verifix Gifts</div>
                <div className="brand-subtitle">{t.adminPanel}</div>
              </div>
            </div>
            {controls}
          </div>
          <h1 className="login-heading">{t.heroTitle}</h1>
          <p className="panel-copy">{t.heroCopy}</p>

          <div className="field">
            <label>{t.email}</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@verifix.uz"
              autoComplete="email"
            />
          </div>
          <div className="field">
            <label>{t.password}</label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={t.password}
              autoComplete="current-password"
            />
          </div>
          {loginError ? <p className="error">{loginError}</p> : null}
          <button className="button full" disabled={busy}>
            {t.login}
          </button>
        </form>
      </main>
    );
  }

  return (
    <div className={`shell ${theme}`}>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-mark">V</div>
            <div>
              <div className="brand-title">Verifix Gifts</div>
              <div className="brand-subtitle">{t.subtitle}</div>
            </div>
          </div>
          <div className="topbar-actions">
            {controls}
            <button className="button secondary" onClick={logout}>
              {t.logout}
            </button>
          </div>
        </div>
      </header>

      <main className="main">
        <section className="admin-hero">
          <div>
            <div className="eyebrow">Verifix HR Suite</div>
            <h1>{t.heroTitle}</h1>
            <p>{t.heroCopy}</p>
          </div>
          <div className="hero-gift" aria-hidden="true">
            <div className="gift-lid" />
            <div className="gift-bow" />
            <div className="gift-box-shape" />
          </div>
        </section>

        <div className="grid">
          <section className="panel">
            <h2 className="panel-title">{t.newRequest}</h2>
            <p className="panel-copy">{t.newRequestCopy}</p>

            <form onSubmit={createRequest}>
              <div className="field">
                <label>{t.employeeName}</label>
                <input
                  className="input"
                  value={employeeName}
                  onChange={(event) => setEmployeeName(event.target.value)}
                  placeholder={t.employeePlaceholder}
                />
              </div>

              <div className="form-row">
                <div className="field">
                  <label>{t.birthday}</label>
                  <input
                    className="input"
                    type="date"
                    value={birthday}
                    onChange={(event) => setBirthday(event.target.value)}
                  />
                </div>
                <div className="field">
                  <label>{t.budget}</label>
                  <input
                    className="input"
                    inputMode="numeric"
                    value={budget}
                    onChange={(event) => setBudget(event.target.value)}
                  />
                </div>
              </div>

              <div className="option-editor-title">{t.giftOptions}</div>
              <div className="options-list">
                {options.map((option, index) => (
                  <div className="option-editor" key={index}>
                    <div className="option-editor-head">
                      <div className="option-editor-title">
                        {t.option} {index + 1}
                      </div>
                      {options.length > 1 ? (
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => removeOption(index)}
                          aria-label={t.remove}
                        >
                          x
                        </button>
                      ) : null}
                    </div>
                    <div className="field">
                      <label>{t.title}</label>
                      <input
                        className="input"
                        value={option.title}
                        onChange={(event) => updateOption(index, { title: event.target.value })}
                        placeholder={t.titlePlaceholder}
                      />
                    </div>
                    <div className="form-row">
                      <div className="field">
                        <label>{t.price}</label>
                        <input
                          className="input"
                          inputMode="numeric"
                          value={option.price}
                          onChange={(event) => updateOption(index, { price: event.target.value })}
                          placeholder="300000"
                        />
                      </div>
                      <div className="field">
                        <label>{t.note}</label>
                        <input
                          className="input"
                          value={option.description}
                          onChange={(event) =>
                            updateOption(index, { description: event.target.value })
                          }
                          placeholder={t.notePlaceholder}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="toolbar">
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => setOptions((current) => [...current, { ...emptyOption }])}
                >
                  {t.addOption}
                </button>
                <button className="button" disabled={busy || !employeeName.trim()}>
                  {t.createLink}
                </button>
              </div>
              {formError ? <p className="error">{formError}</p> : null}
            </form>
          </section>

          <section>
            <div className="toolbar">
              <div>
                <h2 className="panel-title">{t.requestsTitle}</h2>
                <p className="panel-copy" style={{ marginBottom: 0 }}>
                  {t.requestsCopy}
                </p>
              </div>
              <button className="button secondary" onClick={loadRequests}>
                {t.refresh}
              </button>
            </div>

            <div className="metrics">
              <div className="metric">
                <div className="metric-value">{stats.total}</div>
                <div className="metric-label">{t.total}</div>
              </div>
              <div className="metric">
                <div className="metric-value">{stats.pending}</div>
                <div className="metric-label">{t.pending}</div>
              </div>
              <div className="metric">
                <div className="metric-value">{stats.responded}</div>
                <div className="metric-label">{t.responded}</div>
              </div>
            </div>

            <div className="request-list">
              {requests.length ? (
                requests.map((item) => {
                  const chosen = item.options.find(
                    (option) => option._id === item.response?.chosenOptionId
                  );

                  return (
                    <article className="request-card" key={item._id}>
                      <div className="request-card-top">
                        <div className="person">
                          <div className="avatar">{initials(item.employeeName)}</div>
                          <div>
                            <div className="person-name">{item.employeeName}</div>
                            <div className="person-meta">
                              {item.birthday ? `${t.birthday}: ${item.birthday}` : t.noDate}
                            </div>
                          </div>
                        </div>
                        <span className={`badge ${item.status}`}>
                          {item.status === "responded" ? t.responded : t.pending}
                        </span>
                      </div>

                      <div className="link-box">
                        <code>{`${typeof window !== "undefined" ? window.location.origin : ""}/gift/${item.publicId}`}</code>
                        <button className="button secondary" onClick={() => copyGiftLink(item.publicId)}>
                          {copiedId === item.publicId ? t.copied : t.copyLink}
                        </button>
                      </div>

                      <div className="detail-box">
                        <strong>{t.options}:</strong>{" "}
                        {item.options.length
                          ? item.options
                              .map((option) => `${option.title} (${formatMoney(option.price, lang)})`)
                              .join(", ")
                          : t.onlyWishlist}
                        {item.response ? (
                          <>
                            <br />
                            <strong>{t.response}:</strong>{" "}
                            {item.response.choiceType === "option"
                              ? chosen?.title || t.selectedOption
                              : item.response.wishlist}
                          </>
                        ) : null}
                      </div>

                      <button
                        className="button danger"
                        onClick={() => deleteRequest(item.publicId)}
                      >
                        {t.remove}
                      </button>
                    </article>
                  );
                })
              ) : (
                <div className="empty">{t.empty}</div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
