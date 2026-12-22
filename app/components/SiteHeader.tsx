"use client";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect, useRef } from "react";
import { messages, localeInfo, supportedLocales, type Locale } from "../i18n";
import { useSitePreferences } from "../preferences";
import { headings, labels } from "../showcase/copy";
export type SiteSection =
  | "home"
  | "product"
  | "features"
  | "guide"
  | "security"
  | "research"
  | "hashcat"
  | "pricing"
  | "download"
  | "contact";

const guideLabels: Record<Locale, string> = {
  ko: "사용법",
  en: "Guide",
  ja: "使い方",
  "zh-CN": "使用指南",
  ar: "دليل الاستخدام",
  es: "Guía",
  fr: "Guide",
  de: "Anleitung",
};

export default function SiteHeader({
  active,
}: {
  active?: SiteSection;
  context?: string;
}) {
  const { locale, setLocale } = useSitePreferences();
  const ui = labels[locale],
    copy = messages[locale],
    text = headings[locale];
  const theme = useRef<HTMLSelectElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (theme.current)
      theme.current.value =
        document.documentElement.dataset.appearance || "system";
  }, []);
  function changeTheme(value: string) {
    const root = document.documentElement;
    if (value === "system") delete root.dataset.appearance;
    else root.dataset.appearance = value;
    try {
      localStorage.setItem("aiwork-appearance", value);
    } catch {
      /* keep the choice for this page */
    }
  }
  const items = [
    ["product", "/product", copy.nav.product],
    ["guide", "/how-to-use", guideLabels[locale]],
    ["pricing", "/pricing", text.pricing],
    [
      "development",
      "/contact/#development",
      locale === "ko" ? "개발 의뢰" : "Development",
    ],
    ["research", "/research", "Research"],
    ["hashcat", "/hashcat", "Hashcat"],
    ["apps", "/#apps", {
      ko: "출시 앱 소개", en: "Our apps", ja: "アプリ紹介", "zh-CN": "应用介绍",
      ar: "تطبيقاتنا", es: "Apps", fr: "Nos applis", de: "Unsere Apps",
    }[locale]],
    [
      "contact",
      "/contact/#support",
      locale === "ko" ? "고객지원" : copy.nav.contact,
    ],
  ];
  return (
    <header
      className="site-head"
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <a className="skip-link" href="#main-content">
        {locale === "ko" ? "본문으로 이동" : "Skip to content"}
      </a>
      <nav aria-label={ui.navigation}>
        <Link
          href="/"
          prefetch={false}
          className="site-brand"
          aria-label={copy.aria.home}
        >
          <Image
            alt=""
            src="/images/aiwork-b20-128.png"
            width={40}
            height={40}
            loading="eager"
          />
          AIWORK
        </Link>
        <div className="preferences">
          <select
            aria-label={copy.language.trigger}
            value={locale}
            onChange={(event) => setLocale(event.target.value as Locale)}
          >
            {supportedLocales.map((code) => (
              <option key={code} value={code}>
                {localeInfo[code].nativeName}
              </option>
            ))}
          </select>

          <select
            id="theme"
            aria-label={ui.theme}
            ref={theme}
            defaultValue="system"
            onChange={(event) => changeTheme(event.target.value)}
          >
            <option value="system">{ui.system}</option>
            <option value="light">{ui.light}</option>
            <option value="dark">{ui.dark}</option>
          </select>
        </div>
        <button
          type="button"
          className="menu-toggle"
          aria-label={ui.navigation}
          aria-controls="site-links"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? "×" : "☰"}
        </button>
        <div className="site-links" id="site-links" data-open={open}>
          {items.map(([id, href, label]) => (
            <a
              key={id}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={active === id ? "page" : undefined}
            >
              {label}
            </a>
          ))}
          <a
            className="get-link"
            href={active === "download" ? "#mac" : "/download"}
            onClick={() => setOpen(false)}
          >
            {locale === "ko" ? "다운로드" : "Download"} ↓
          </a>
        </div>
      </nav>
    </header>
  );
}
