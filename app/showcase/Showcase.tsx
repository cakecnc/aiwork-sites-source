"use client";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { messages, type Locale } from "../i18n";
import { useSitePreferences } from "../preferences";
import SiteHeader from "../components/SiteHeader";
import SiteFooter from "../components/SiteFooter";
import { mountMotion } from "./motion";
import "./landing.css";

import { gwimunrokLinks, headings, labels, lumiBloomLinks, shot } from "./copy";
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
function Walkthrough({
  locale,
  run,
  onRun,
}: {
  locale: Locale;
  run: number;
  onRun: () => void;
}) {
  const ui = labels[locale];
  const title = ui.walk;
  return (
    <div
      role="group"
      aria-label={ui.example}
      className="frame"
      dir={locale === "ar" ? "rtl" : "ltr"}
      lang={locale}
    >
      <div id="demo" className={run ? "playing" : ""}>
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
          <div key={"story" + run} className="story">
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
              <span className="spark">✦</span> AIWORK{" "}
              <button className="play" type="button" onClick={onRun}>
                ▷ {run ? ui.replay : ui.play}
              </button>
            </div>
            <div key={"ctx" + run} className="ctx">
              {ui.attached}　·　{title}
            </div>
            <div key={"q" + run} className="q">
              {ui.question}
            </div>
            <div key={"answer" + run} className="answer">
              <div className="chathead">
                <span className="spark">✦</span>
              </div>
              <strong>{ui.route}</strong>
              {ui.reply}
            </div>
            <div key={"ask" + run} className="ask" aria-hidden="true">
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
            <div className="face front" aria-hidden={back} inert={back}>
              <Walkthrough
                locale={locale}
                run={run}
                onRun={() => setRun((n) => n + 1)}
              />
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
    </figure>
  );
}

export default function Showcase() {
  const { locale } = useSitePreferences();
  const game = gwimunrokLinks(locale);
  const ko = locale === "ko",
    ui = labels[locale],
    text = headings[locale],
    copy = messages[locale];
  const track = useRef<HTMLElement>(null);

  const [back, setBack] = useState(false);
  useEffect(() => mountMotion(track.current!, setBack), []);
  return (
    <>
      <SiteHeader active="home" />
      <div id="showcase">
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
          <section
            className="dev-intro limit"
            lang={ko ? "ko" : "en"}
            dir="ltr"
            aria-labelledby="dev-home"
          >
            <p className="section-kicker">{ko ? "개발 의뢰" : "Development"}</p>
            <h2 id="dev-home">
              {ko ? (
                <>
                  AI로 시작한 개발,
                  <br />
                  AIWORK가 완성합니다.
                </>
              ) : (
                <>
                  Started with AI?
                  <br />
                  Let’s get it ready to launch.
                </>
              )}
            </h2>
            <p className="dev-summary">
              {ko
                ? "AI로 만든 앱이 실행되지 않거나 웹사이트 배포가 막혔나요? 기존 코드를 검토하고 오류 수정부터 기능 개선, 서버 연동과 출시까지 도와드립니다."
                : "We review AI-generated code, fix bugs and help you finish and launch your app, website or software."}
            </p>
            <div className="dev-actions">
              <a className="primary-button" href="/contact/#development">
                {ko ? "개발 의뢰하기" : "Start a project"} ↗
              </a>
              <a className="secondary-button" href="/contact/#ai-code">
                {ko ? "AI 코드 수정 상담" : "Get help with AI code"} ↗
              </a>
            </div>
          </section>
          <section
            className="discover limit"
            aria-label={ko ? "다른 서비스" : "More from C&C"}
          >
            <a href="/research">
              Research <span>↗</span>
            </a>
            <a href="/hashcat">
              Hashcat <span>↗</span>
            </a>
            <a href="#apps">
              {ko ? "앱 소개" : "Our apps"} <span>↓</span>
            </a>
          </section>
          <section className="limit app-gallery" id="apps" aria-labelledby="apps-title">
            <h2 id="apps-title">{ko ? "앱 소개" : "Our apps"}</h2>
            <div>
              <a href={lumiBloomLinks(locale).page}>
                <Image src="/lumi-bloom/bloom-512.png" alt="" width={80} height={80} unoptimized />
                <span><strong>LUMI BLOOM</strong>
                  {ko ? "빛의 길을 잇고 나만의 정원을 가꿔 보세요." : "Connect paths of light and grow your garden."}
                </span><span aria-hidden="true">↗</span>
              </a>
              <a href={"/stitch-the-sea/?lang=" + (locale === "zh-CN" ? "zh-Hans" : ko || locale === "ja" ? locale : "en")}>
                <Image src="/stitch-the-sea/tv-ko.jpg" alt="" width={80} height={80} unoptimized />
                <span><strong>{ko ? "수평선을 꿰매다" : "Stitch the Sea"}</strong>
                  {ko ? "달빛 아래 수평선을 움직이는 100개의 퍼즐." : "Shape the moonlit horizon across 100 puzzles."}
                </span><span aria-hidden="true">↗</span>
              </a>
              <a href={game.page} dir="ltr" lang={game.language}>
                <Image src="/gwimunrok/fox.png" alt="" width={80} height={80} unoptimized />
                <span><strong>{game.name}</strong>
                  {game.label} · iPhone &amp; iPad
                </span><span aria-hidden="true">↗</span>
              </a>
            </div>
          </section>
        </main>
      </div>
      <SiteFooter />
    </>
  );
}
