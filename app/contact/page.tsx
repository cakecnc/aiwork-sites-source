import SearchInfo from "../SearchInfo";
import type { Metadata } from "next";
import { pageMetadata } from "../page-metadata";
import Link from "next/link";
import DetailPage from "../components/DetailPage";
import PurchaseInquiryForm from "../components/PurchaseInquiryForm";
import { SUPPORT_EMAIL } from "../site-config";

export const metadata: Metadata = pageMetadata(
  "/contact",
  "개발 의뢰 · AI 코드 수정·완성 | AIWORK 고객지원",
  "AI로 만든 프로그램·앱·웹사이트의 오류 수정, 기능 개선, 출시와 신규 개발을 상담하세요. AIWORK 제품 문의와 구매 상담도 가능합니다.",
);

const inquiries = [
  {
    label: "PRODUCT",
    title: "제품·출시 문의",
    description:
      "AIWORK Browser와 Desktop의 공개 일정, 제공 환경을 확인합니다.",
    subject: "AIWORK 제품·출시 문의",
  },
  {
    label: "BUSINESS",
    title: "도입 상담",
    description:
      "현재 사용하는 도구와 연동할 자료, 필요한 보안 조건을 알려주세요.",
    subject: "AIWORK 도입 상담",
  },
  {
    label: "PURCHASE",
    title: "구매 문의",
    description: "제공 범위, 디지털 상품 구성과 구매 절차를 먼저 확인합니다.",
    subject: "AIWORK 구매 문의",
  },
];

export default function ContactPage() {
  return (
    <>
      <SearchInfo kind="development" />
      <DetailPage
        active="contact"
        eyebrow="CONTACT AIWORK"
        status="이메일·전화 상담"
        title={
          <>
            개발부터 제품 도입까지,
            <br />
            무엇이 필요하세요?
          </>
        }
        description="프로그램·앱·웹사이트 신규 개발과 AI 코드 수정·완성을 의뢰하세요. 제품 도입과 구매는 아래 고객지원에서 상담할 수 있습니다."
        imageLabel="AIWORK CONTACT AGENT"
      >
        <section className="content-section" id="support">
          <div className="content-heading">
            <span>CONTACT PATH</span>
            <h2>AIWORK 제품 문의</h2>
            <p>
              아래 버튼은 이메일 앱을 엽니다. 비밀번호, API 키, 메일 앱
              비밀번호, 주민등록번호나 결제정보는 문의 내용에 입력하지 마세요.
            </p>
          </div>
          <div className="content-grid content-grid-three">
            {inquiries.map((item) => (
              <article className="fact-card contact-card" key={item.label}>
                <small>{item.label}</small>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
                <a
                  className="secondary-button"
                  href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
                    item.subject,
                  )}&body=${encodeURIComponent(
                    "이름:\n회사명:\n현재 사용 도구:\n관심 기능:\n도입 목적:\n희망 일정:\n",
                  )}`}
                >
                  이메일 작성 <span>↗</span>
                </a>
              </article>
            ))}
          </div>
        </section>

        <section className="content-section" id="purchase-inquiry">
          <div className="content-heading readable-copy">
            <span>PURCHASE INQUIRY</span>
            <h2>구매 전에 제공 범위를 확인하세요</h2>
            <p>
              관심 상품과 필요한 기능을 남기면 운영자가 현재 제공 상태와 일정을
              확인해 답변합니다. 이 등록은 구매 또는 결제 완료가 아닙니다.
            </p>
          </div>
          <PurchaseInquiryForm />
        </section>

        <section className="contact-information">
          <div>
            <span className="section-kicker">CONTACT</span>
            <h2>AIWORK 운영 문의</h2>
            <p>평일 업무시간 기준으로 확인 후 순차 답변합니다.</p>
          </div>
          <address>
            <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>
            <a href="tel:+82806647077">+82-80-664-7077</a>
          </address>
        </section>

        <section className="company-panel">
          <div>
            <span>OPERATOR</span>
            <h2>주식회사 씨엔씨코퍼레이션</h2>
          </div>
          <dl>
            <div>
              <dt>사업자등록번호</dt>
              <dd>140-81-50087</dd>
            </div>
            <div>
              <dt>사업장 주소</dt>
              <dd>
                경기도 부천시 원미구 부천로198번길 36
                <br />
                (춘의동, 춘의테크노파크 102-208)
              </dd>
            </div>
          </dl>
          <Link className="secondary-button" href="/privacy">
            개인정보처리방침
          </Link>
        </section>
      </DetailPage>
    </>
  );
}
