"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useSitePreferences } from "../preferences";
import PurchaseFields from "../components/PurchaseInquiryForm";
import { PURCHASE_PRODUCTS, SUPPORT_EMAIL } from "../site-config";

const supportOptions = [
  {
    id: "product",
    ko: "제품·출시 문의",
    en: "Products & releases",
    hint: [
      "예시) AIWORK Browser를 사용할 수 있는 운영체제와 출시 일정을 알고 싶습니다.",
      "Which operating systems does AIWORK Browser support?",
    ],
  },
  {
    id: "business",
    ko: "도입 상담",
    en: "Business adoption",
    hint: [
      "예시) 팀에서 사용하는 주문 관리 도구와 연동할 수 있나요?",
      "Can we integrate AIWORK with our order management system?",
    ],
  },
  {
    id: "purchase",
    ko: "구매 문의",
    en: "Purchase",
    hint: [
      "예시) 5명이 사용할 때 비용과 구매 절차를 알고 싶습니다.",
      "How much would it cost for five people?",
    ],
  },
];
const developmentOptions = [
  {
    id: "program",
    ko: "프로그램",
    en: "Software",
    hint: [
      "예시) 엑셀 주문 내역을 정리해 거래명세서를 만드는 Windows 프로그램",
      "A Windows tool that creates invoices from spreadsheet orders",
    ],
  },
  {
    id: "app",
    ko: "앱",
    en: "Mobile app",
    hint: [
      "예시) 고객이 예약 시간을 선택하고 알림을 받는 iPhone·Android 앱",
      "An iPhone and Android app for booking appointments and sending reminders",
    ],
  },
  {
    id: "web",
    ko: "웹사이트",
    en: "Website",
    hint: [
      "예시) 모바일에서도 제품을 둘러보고 견적을 요청할 수 있는 홈페이지",
      "A responsive product catalog with a quote request form",
    ],
  },
  {
    id: "ai",
    ko: "AI 코드 수정·완성",
    en: "AI code repair",
    hint: [
      "예시) Cursor로 만든 예약 앱에서 로그인하면 빈 화면이 나와요. 오류를 고치고 앱 출시까지 하고 싶습니다.",
      "Example: My AI-built app shows a blank page after login. I need help fixing it and releasing it.",
    ],
  },
  {
    id: "maintenance",
    ko: "기능 개선·유지보수",
    en: "Maintenance",
    hint: [
      "예시) 기존 주문 관리 화면에 엑셀 내보내기를 추가하고 싶습니다.",
      "Example: Add spreadsheet export to our orders page.",
    ],
  },
  {
    id: "launch",
    ko: "출시·배포 지원",
    en: "Launch & deployment",
    hint: [
      "예시) 개발이 끝난 앱을 앱스토어에 출시하고 싶습니다.",
      "Example: Help me publish my finished app to the App Store.",
    ],
  },
];

const aiIndex = developmentOptions.findIndex((option) => option.id === "ai");
const extra = [
  ["tool", "사용한 AI 도구", "AI tool", "ChatGPT, Cursor, Claude…"],
  ["progress", "현재 개발 단계", "Current stage", ""],
  ["source", "소스코드 보유 여부", "Source code available?", ""],
  [
    "url",
    "공개 참고 사이트·GitHub 주소",
    "Public website or GitHub link",
    "https://",
  ],
  ["budget", "예상 예산", "Budget", ""],
] as const;
const endpoint = "/contact/submit/index.php";
export default function InquiryForms() {
  const [available, enable] = useState<boolean | null>(null);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    const timer = setTimeout(() => {
      abort.abort();
      enable(false);
    }, 8000);
    fetch(endpoint, {
      cache: "no-store",
      signal: abort.signal,
      credentials: "omit",
    })
      .then(async (r) => {
        enable(r.ok && (await r.json()).ready === true);
      })
      .catch(() => {
        if (!abort.signal.aborted) enable(false);
      })
      .finally(() => clearTimeout(timer));
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [attempt]);
  function reconnect() {
    enable(null);
    retry((n) => n + 1);
  }
  return (
    <>
      <InquiryForm available={available} reconnect={reconnect} />
      <InquiryForm product available={available} reconnect={reconnect} />
    </>
  );
}

function InquiryForm({
  product = false,
  available,
  reconnect,
}: {
  product?: boolean;
  available: boolean | null;
  reconnect: () => void;
}) {
  const options = product ? supportOptions : developmentOptions;
  const titleId = product ? "support-title" : "dev-title";
  const { locale } = useSitePreferences();
  const ko = locale === "ko";
  const [selected, select] = useState(0);
  const [state, setState] = useState<
    "ready" | "busy" | "accepted" | "failed" | "limit" | "uncertain"
  >("ready");
  const lock = useRef(false);
  const last = useRef({ data: "", key: "" });
  const [ticket, setTicket] = useState("");
  const item = options[selected];
  const ai = item.id === "ai";
  const purchase = item.id === "purchase";
  const maxLength = purchase ? 2000 : 440;
  useEffect(() => {
    const sync = () => {
      if (lock.current) return;
      if (product && location.hash === "#purchase-inquiry") {
        select(supportOptions.findIndex((o) => o.id === "purchase"));
        setState("ready");
      } else if (!product && location.hash === "#ai-code") {
        select(aiIndex);
        setState("ready");
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [product]);
  const busy = state === "busy";
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current || !available) return;
    const form = e.currentTarget;
    const fields = new FormData(form);
    const read = (name: string) => String(fields.get(name) ?? "").trim();
    const details = ai
      ? extra
          .filter(([name]) => read(name))
          .map(([name, label]) => label + " · " + read(name))
      : [];
    if (purchase) {
      const chosen = PURCHASE_PRODUCTS.find((p) => p.id === read("product"));
      if (!chosen || read("name").length < 2) {
        setState("failed");
        return;
      }
    }
    const data = {
      kind: item.id,
      ...(purchase
        ? {
            product: read("product"),
            name: read("name"),
            company: read("company"),
          }
        : {}),
      message: [read("message"), ...details].join("\n"),
      schedule: read("schedule"),
      email: read("email"),
      website: read("website"),
      consent: fields.has("consent"),
    };
    if (read("message").length < 10 || read("message").length > maxLength) {
      setState("failed");
      return;
    }
    lock.current = true;
    setState("busy");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
      const snapshot = JSON.stringify(data);
      if (last.current.data !== snapshot)
        last.current = { data: snapshot, key: crypto.randomUUID() };
      const response = await fetch(endpoint, {
        method: "POST",
        mode: "same-origin",
        redirect: "error",
        credentials: "omit",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({ ...data, requestKey: last.current.key }),
      });
      if (response.status === 429) {
        setState("limit");
        return;
      }
      if (response.status === 422) {
        setState("failed");
        return;
      }
      const result = await response.json();
      if (
        response.status !== 200 ||
        result.accepted !== true ||
        !/^[A-F0-9]{12}$/.test(result.ticket)
      ) {
        setState("uncertain");
        return;
      }
      setTicket(result.ticket);
      form.reset();
      if (!product) select(location.hash === "#ai-code" ? aiIndex : 0);
      last.current = { data: "", key: "" };
      setState("accepted");
    } catch {
      setState("uncertain");
    } finally {
      clearTimeout(timer);
      lock.current = false;
    }
  }
  const status = {
    ready: "",
    busy: ko ? "접수 중…" : "Submitting…",
    accepted: ko
      ? "접수했습니다. 문의 번호 " + ticket
      : "Inquiry received. Reference " + ticket,
    failed: purchase
      ? ko
        ? "이름(2자 이상), 회신 이메일, 문의 내용과 동의를 확인해 주세요."
        : "Check your name, email, message and consent."
      : ko
        ? "회신 이메일과 문의 내용(10~440자), 동의를 확인해 주세요."
        : "Check your email, details (10–440 characters) and consent.",
    limit: ko ? "잠시 후 다시 시도해 주세요." : "Please try again later.",
    uncertain: ko
      ? "접수 여부를 확인하지 못했습니다. 입력한 내용을 유지했습니다. 같은 내용으로 다시 확인하거나 전화로 문의해 주세요."
      : "We could not confirm submission. Your details are still here. Retry without editing or call us.",
  }[state];
  return (
    <section
      className="dev-inquiry"
      id={product ? "support" : "development"}
      aria-labelledby={titleId}
      lang={ko ? "ko" : "en"}
      dir="ltr"
    >
      <div id={product ? "purchase-inquiry" : "ai-code"}>
        {product ? (
          <>
            <span className="section-kicker">AIWORK SUPPORT</span>
            <h2 id={titleId}>
              {ko ? "AIWORK 제품 문의" : "AIWORK product support"}
            </h2>
            <p>
              {ko
                ? "제품과 출시 일정, 도입 환경이나 구매 절차를 문의하세요. 입력하신 이메일로 답변드립니다."
                : "Ask about releases, deployment or buying AIWORK. We’ll reply by email."}
            </p>
            {purchase && (
              <p>
                {ko
                  ? "구매 문의를 접수해도 주문이나 결제가 진행되지 않습니다."
                  : "This inquiry does not place an order or start a payment."}
              </p>
            )}
          </>
        ) : (
          <>
            <span className="section-kicker">
              {ko ? "개발 의뢰" : "Development"}
            </span>
            <h2 id={titleId}>
              {ko ? "어떤 도움이 필요하신가요?" : "How can we help?"}
            </h2>
            <p>
              {ko
                ? "AI로 만든 앱, 프로그램, 웹사이트가 원하는 대로 작동하지 않나요? 기존 코드를 검토해 오류를 바로잡고 필요한 기능을 추가해 출시까지 도와드립니다."
                : "We build new software and websites, fix AI-generated code and help you launch. Tell us where you got stuck."}
            </p>
            <p>
              <strong>{ko ? "AI 코드 수정·완성" : "AI code repair"}</strong>
              <br />
              {ko
                ? "만들고 있는 기능과 막힌 부분을 알려주세요. 소스코드가 없어도 현재 상황부터 상담할 수 있습니다."
                : "Describe what you built and where you got stuck. You can start without sharing your code."}
            </p>
          </>
        )}
        <p>{SUPPORT_EMAIL}</p>
        <p>
          <a href="tel:+82806647077">+82-80-664-7077</a>
        </p>
      </div>
      <form
        className="dev-fields"
        method="post"
        action={endpoint}
        onSubmit={submit}
        aria-busy={busy}
        onChange={() => {
          if (!lock.current) setState("ready");
        }}
      >
        <input
          type="text"
          hidden
          name="website"
          autoComplete="off"
          tabIndex={-1}
        />
        <fieldset disabled={busy}>
          <legend>
            {product
              ? ko
                ? "문의 유형"
                : "Inquiry type"
              : ko
                ? "의뢰 분야"
                : "Project type"}
          </legend>
          {options.map((o, i) => (
            <label key={o.en} className={i === selected ? "chosen" : undefined}>
              <input
                type="radio"
                name={product ? "support-type" : "development-type"}
                checked={i === selected}
                onChange={() => {
                  select(i);
                  if (product)
                    history.replaceState(
                      history.state,
                      "",
                      o.id === "purchase" ? "#purchase-inquiry" : "#support",
                    );
                  else if (location.hash === "#ai-code" && i !== aiIndex)
                    history.replaceState(history.state, "", "#development");
                }}
              />
              {ko ? o.ko : o.en}
            </label>
          ))}
        </fieldset>
        {purchase && <PurchaseFields ko={ko} busy={busy} />}
        <label>
          {ko ? "회신 이메일" : "Reply email"}
          <input
            type="email"
            name="email"
            required
            maxLength={254}
            disabled={busy}
            autoComplete="email"
          />
        </label>
        <label>
          {product
            ? ko
              ? "문의 내용"
              : "Your question"
            : ko
              ? "필요한 기능과 사용 환경"
              : "Project details"}
          <textarea
            name="message"
            required
            disabled={busy}
            minLength={10}
            maxLength={maxLength}
            rows={5}

            placeholder={item.hint[ko ? 0 : 1]}
          />
        </label>
        {ai && (
          <details open className="ai-fields">
            <summary>
              {ko ? "AI 프로젝트 정보 (선택)" : "AI project details (optional)"}
            </summary>
            {extra.map(([name, kr, en, hint]) => (
              <label key={name}>
                {ko ? kr : en}
                <input
                  type={name === "url" ? "url" : "text"}
                  name={name}
                  placeholder={hint}
                  maxLength={name === "url" ? 180 : 60}
                  disabled={busy}
                />
              </label>
            ))}
          </details>
        )}
        <label>
          {ko ? "희망 일정 (선택)" : "Timeline (optional)"}
          <input
            type="text"
            name="schedule"
            disabled={busy}
            maxLength={50}

            placeholder={
              ko ? "예시) 3월 중 시범 운영" : "For example, a pilot in March"
            }
          />
        </label>
        <small>
          {ko
            ? `10~${maxLength}자로 작성해 주세요. 비밀번호·API 키·고객 정보와 비공개 링크는 적지 마세요.`
            : `Use 10–${maxLength} characters. Leave out passwords and customer data.`}
        </small>
        <label
          style={{ display: "flex", alignItems: "flex-start", fontWeight: 400 }}
        >
          <input type="checkbox" name="consent" required disabled={busy} />
          {ko
            ? "문의 확인과 답변을 위해 이메일과 작성 내용을 수집하고 이용하는 데 동의합니다. (필수)"
            : "I agree to the use of my email and inquiry details to process and reply to my request. (Required)"}
        </label>
        {product && (
          <small>
            <a href="/privacy">{ko ? "개인정보처리방침" : "Privacy policy"}</a>
          </small>
        )}
        {available === false && (
          <small role="alert">
            {ko
              ? "온라인 접수 연결을 확인하지 못했습니다. 잠시 후 다시 연결해 주세요."
              : "Online support is unavailable. Reconnect in a moment."}
          </small>
        )}
        <div className="dev-actions">
          {available === false ? (
            <button
              type="button"
              className="primary-button"
              onClick={reconnect}
            >
              {ko ? "다시 연결" : "Reconnect"}
            </button>
          ) : (
            <button
              type="submit"
              className="primary-button"
              disabled={busy || available === null}
            >
              {available === null
                ? ko
                  ? "접수 방법 확인 중…"
                  : "Checking availability…"
                : busy
                  ? status
                  : state === "uncertain"
                    ? ko
                      ? "접수 다시 확인"
                      : "Check again"
                    : ko
                      ? product
                        ? "제품 문의 접수"
                        : "개발 문의 접수"
                      : product
                        ? "Submit product inquiry"
                        : "Submit inquiry"}
            </button>
          )}
        </div>
        <div role="status" aria-live="polite">
          {status}
        </div>
      </form>
    </section>
  );
}
