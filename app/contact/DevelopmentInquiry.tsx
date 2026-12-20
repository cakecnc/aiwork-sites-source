"use client";

import { useState } from "react";
import { useSitePreferences } from "../preferences";
import { SUPPORT_EMAIL } from "../site-config";

const options = [
  {
    ko: "프로그램",
    en: "Software",
    hint: [
      "예시) 엑셀 주문 내역을 정리해 거래명세서를 만드는 Windows 프로그램",
      "A Windows tool that creates invoices from spreadsheet orders",
    ],
  },
  {
    ko: "앱",
    en: "Mobile app",
    hint: [
      "예시) 고객이 예약 시간을 선택하고 알림을 받는 iPhone·Android 앱",
      "An iPhone and Android app for booking appointments and sending reminders",
    ],
  },
  {
    ko: "웹페이지",
    en: "Website",
    hint: [
      "예시) 모바일에서도 제품을 둘러보고 견적을 요청할 수 있는 홈페이지",
      "A responsive product catalog with a quote request form",
    ],
  },
];

export default function DevelopmentInquiry() {
  const { locale } = useSitePreferences();
  const ko = locale === "ko";
  const [selected, select] = useState(0);
  const [notes, write] = useState("");
  const [schedule, plan] = useState("");
  const [copyState, setCopyState] = useState<"ready" | "copied" | "manual">(
    "ready",
  );
  const item = options[selected];
  const subject = ko
    ? item.ko + " 개발 문의"
    : item.en + " development inquiry";
  const body = [
    (ko ? "개발 분야 · " : "Project · ") + (ko ? item.ko : item.en),
    (ko ? "희망 일정 · " : "Timeline · ") +
      (schedule.trim() || (ko ? "협의" : "Flexible")),
    "",
    ko ? "필요한 기능과 사용 환경" : "Features and intended use",
    notes.trim(),
  ].join("\r\n");
  const email =
    "mailto:" +
    SUPPORT_EMAIL +
    "?subject=" +
    encodeURIComponent(subject) +
    "&body=" +
    encodeURIComponent(body);
  const draft = subject + "\r\n\r\n" + body;
  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setCopyState("copied");
    } catch {
      setCopyState("manual");
    }
  }
  return (
    <section
      className="dev-inquiry"
      id="development"
      aria-labelledby="dev-title"
      lang={ko ? "ko" : "en"}
      dir="ltr"
      onChange={() => setCopyState("ready")}
    >
      <div>
        <span className="section-kicker">DEVELOPMENT</span>
        <h2 id="dev-title">{ko ? "맞춤 개발 문의" : "Custom development"}</h2>
        <p>
          {ko
            ? "누가 어떤 일을 할 때 쓸지 알려주세요. 필요한 기능과 일정이 정해지지 않았다면 해결하고 싶은 문제부터 적어도 좋습니다."
            : "Tell us who will use it and what they need to do. If the scope is still open, describe the problem you want to solve."}
        </p>
        <p>
          <a href={"mailto:" + SUPPORT_EMAIL}>{SUPPORT_EMAIL}</a>
        </p>
        <p>
          <a href="tel:+82806647077">+82-80-664-7077</a>
        </p>
      </div>
      <div className="dev-fields">
        <fieldset>
          <legend>{ko ? "개발 분야" : "Project type"}</legend>
          {options.map((o, i) => (
            <label key={o.en}>
              <input
                type="radio"
                name="development-type"
                checked={i === selected}
                onChange={() => select(i)}
              />
              {ko ? o.ko : o.en}
            </label>
          ))}
        </fieldset>
        <label>
          {ko ? "필요한 기능과 사용 환경" : "Project details"}
          <textarea
            value={notes}
            maxLength={440}
            rows={5}
            onChange={(e) => write(e.target.value)}
            placeholder={item.hint[ko ? 0 : 1]}
          />
        </label>
        <label>
          {ko ? "희망 일정 (선택)" : "Timeline (optional)"}
          <input
            type="text"
            value={schedule}
            maxLength={50}
            onChange={(e) => plan(e.target.value)}
            placeholder={
              ko ? "예시) 3월 중 시범 운영" : "For example, a pilot in March"
            }
          />
        </label>
        <small>
          {ko
            ? "비밀번호나 고객 정보는 적지 마세요. 이메일 앱에서 내용을 확인하고 보내야 문의가 접수됩니다."
            : "Leave out passwords and customer data. Review and send the message in your email app to complete your inquiry."}
        </small>
        <div className="dev-actions">
          <a className="primary-button" href={email}>
            {ko ? "문의 메일 작성" : "Compose email"} ↗
          </a>
          <button type="button" className="secondary-button" onClick={copy}>
            {ko ? "문의 내용 복사" : "Copy inquiry"}
          </button>
        </div>
        <div role="status">
          {copyState === "copied" ? (
            ko ? (
              "복사했습니다. 사용하시는 메일에 붙여 넣어 보내세요."
            ) : (
              "Copied. Paste into your email and send."
            )
          ) : copyState === "manual" ? (
            <label>
              {ko
                ? "아래 내용을 직접 복사하세요."
                : "Select and copy the text below."}
              <textarea
                readOnly
                value={draft}
                onFocus={(e) => e.target.select()}
              />
            </label>
          ) : null}
        </div>
      </div>
    </section>
  );
}
