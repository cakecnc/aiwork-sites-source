"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { messages, localeInfo, supportedLocales, type Locale } from "../i18n";
import { useSitePreferences } from "../preferences";
import { DONATION_URL, SUPPORT_EMAIL } from "../site-config";
import { mountMotion } from "./motion";
import "./landing.css";

import { headings, labels, shot } from "./copy";
function lines(text: string) {
  const [first, second] = text.split("\n");
  return second ? (
    <>
      {first}
      <br className="phone" />
      {second}
    </>
  ) : (
    first
  );
}
function Walkthrough({ locale, run }: { locale: Locale; run: number }) {
  const ui = labels[locale];
  const title = ui.walk;
  return (
    <div className="frame" dir={locale === "ar" ? "rtl" : "ltr"} lang={locale}>
      <div id="demo" key={run} className={run ? "playing" : ""}>
        <div className="tabs">
          <div className="lights">
            <i />
            <i />
            <i />
          </div>
          <div className="tab">
            {title}
            <span>×</span>
          </div>
          ＋<small>AIWORK　 /　 FREE</small>
        </div>
        <div className="loc">
          ‹　 ›　 ↻ <span>walk.example / trails</span> ☆　 ◫
        </div>
        <div className="scene">
          <div className="story">
            <Image
              className="land"
              src="/images/product/walk.svg"
              alt=""
              width={640}
              height={278}
              loading="eager"
            />
            <div className="copy">
              <small>THE WALKING JOURNAL　 /　 07</small>
              <h3>{title}</h3>
              <p>{ui.article}</p>
            </div>
          </div>
          <div className="chat">
            <div className="chathead">
              <span className="spark">✦</span> AIWORK
            </div>
            <div className="ctx">
              {ui.attached}　·　{title}
            </div>
            <div className="q">{ui.question}</div>
            <div className="answer">
              <div className="chathead">
                <span className="spark">✦</span>
              </div>
              <strong>{ui.route}</strong>
              {ui.reply}
            </div>
            <div className="ask" aria-hidden="true">
              {ui.more}
              <span>↑</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Product({ locale, back }: { locale: Locale; back: boolean }) {
  const ui = labels[locale];
  const [run, setRun] = useState(0);
  return (
    <figure className="device" id="product">
      <div className="rig" dir="ltr">
        <div className="floor" aria-hidden="true" />
        <div className="stage">
          <div className="rotor">
            {Array.from({ length: 15 }, (_, i) => (
              <i
                aria-hidden="true"
                className="slice"
                key={i}
                style={{ "--z": (i - 7) / 8 } as CSSProperties}
              />
            ))}
            <div className="rail" aria-hidden="true" />
            <div className="face front" aria-hidden={back}>
              <Walkthrough locale={locale} run={run} />
            </div>
            <div className="face rear" aria-hidden={!back}>
              <Image
                className="real"
                src={shot}
                width={2200}
                height={1379}
                loading="eager"
                alt={ui.alt}
              />
            </div>
          </div>
        </div>
      </div>
      <figcaption className="control">
        <span id="moved" dir="ltr" aria-hidden="true">
          <span>{back ? ui.up : ui.down}</span>
          <span id="bar" />
          <span id="degree">0°</span>
        </span>
        <button type="button" id="turn">
          {back ? ui.returnDemo : ui.view}
        </button>
        {back ? (
          <a
            className="play"
            href={shot}
            target="_blank"
            rel="noopener noreferrer"
          >
            {ui.enlarge}
          </a>
        ) : (
          <button
            type="button"
            className="play"
            onClick={() => setRun((n) => n + 1)}
          >
            <span aria-hidden="true">▶</span>
            {run ? ui.replay : ui.play}
          </button>
        )}
        <span id="caption" aria-live="polite">
          {back ? ui.actual : ui.example}
        </span>
      </figcaption>
    </figure>
  );
}

export default function Showcase() {
  const { locale, setLocale } = useSitePreferences();
  const ko = locale === "ko",
    ui = labels[locale],
    text = headings[locale],
    copy = messages[locale];
  const track = useRef<HTMLElement>(null);
  const [theme, setTheme] = useState("system");
  const [back, setBack] = useState(false);
  useEffect(() => mountMotion(track.current!, setBack), []);
  return (
    <div id="showcase" data-theme={theme === "system" ? undefined : theme}>
      <header>
        <nav aria-label={ui.navigation}>
          <a href="#showcase" className="wordmark">
            <Image
              alt=""
              src="/images/aiwork-product-mark.svg"
              width={28}
              height={28}
            />
            AIWORK
          </a>
          <div className="menus">
            <a href="#free">{text.free}</a>
            <a href="/how-to-use">{text.guide}</a>
            <a href="/pricing">{text.pricing}</a>
            <a href="/contact">{copy.nav.contact}</a>
            <label className="pref">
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
            </label>
            <label className="pref">
              <select
                id="theme"
                aria-label={ui.theme}
                value={theme}
                onChange={(event) => setTheme(event.target.value)}
              >
                <option value="system">{ui.system}</option>
                <option value="light">{ui.light}</option>
                <option value="dark">{ui.dark}</option>
              </select>
            </label>
          </div>
        </nav>
      </header>
      <main id="main-content">
        <section className="track" id="home" ref={track}>
          <div className="pin">
            <div className="intro">
              <p className="tag">AIWORK Browser Free</p>
              <h1>{lines(text.title)}</h1>
              <p className="desc">{lines(text.subtitle)}</p>
              <div className="actions">
                <a className="download-link" href="/download">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4" />
                  </svg>
                  <span className="mac">{text.download}</span>
                  <span className="phone">
                    {ko ? "Mac 설치 안내" : text.download}
                  </span>
                </a>
                <a className="learn" href="#free">
                  {ko ? "무료판 알아보기" : text.free} ›
                </a>
              </div>
              <p className="meta">
                macOS 12+ · Apple Silicon / Intel · {ui.model}
              </p>
            </div>
            <div className="later" aria-hidden="true">
              <h2>{ui.real}</h2>
              <p>{ui.split}</p>
            </div>
            <Product locale={locale} back={back} />
          </div>
        </section>
        <section className="terms" id="free" lang={locale}>
          <div className="limit">
            <h2>{ui.start}</h2>
            <div className="setup-steps">
              <article id="download">
                <h3>01　{ui.install}</h3>
                <p>{ui.dmgtip}</p>
                <a className="learn" href="/download">
                  {ui.get} ›
                </a>
              </article>
              <article id="capabilities">
                <h3>02　{ui.workspace}</h3>
                <p>{ui.limits}</p>
                <a className="learn" href="/features">
                  {copy.nav.features} ›
                </a>
              </article>
              <article id="how-it-works">
                <h3>03　{ui.connect}</h3>
                <p>{ui.consent}</p>
                <a className="learn" href="/how-to-use">
                  {text.guide} ›
                </a>
              </article>
            </div>
            <details id="payments">
              <summary>{ui.compare}</summary>
              <p>{ui.pro}</p>
              <a className="learn" href="/pricing">
                {text.pricing} ›
              </a>
            </details>
          </div>
        </section>
      </main>
      <footer className="limit" id="site-footer">
        <div className="routes" id="digital-tools">
          <a href="/product">{copy.nav.product}</a>
          <a href="/how-to-use">{text.guide}</a>
          <a href="/pricing">{text.pricing}</a>
          <a href="/download">{ui.get}</a>
          <a id="security" href="/security">
            {copy.nav.security}
          </a>
          <a href="/privacy">{ui.privacy}</a>
          <a href="/contact">{copy.nav.contact}</a>
          <a href="/research">Research</a>
          <a href="/hashcat">Hashcat</a>
          <a href={DONATION_URL} target="_blank" rel="noopener noreferrer">
            {copy.payments.supportAction} ↗
          </a>
        </div>
        <address>
          주식회사 씨엔씨코퍼레이션 · 사업자등록번호 140-81-50087 · 경기도
          부천시 원미구 부천로198번길 36 (춘의테크노파크 102-208)
          <br />
          <a href="tel:0806647077">080-664-7077</a> ·{" "}
          <a href={"mailto:" + SUPPORT_EMAIL}>{SUPPORT_EMAIL}</a>
        </address>
        <div className="ccLinks">
          <a
            href="https://cakesalon.kr/?utm_source=aiwork&utm_medium=referral&utm_campaign=footer"
            target="_blank"
            rel="noopener noreferrer"
          >
            {ui.cake} ↗
          </a>
        </div>
        <small>{copy.footer.copyright} A service of C&amp;C Corporation.</small>
      </footer>
    </div>
  );
}
