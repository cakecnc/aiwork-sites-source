import SearchInfo from "../SearchInfo";
import type { Metadata } from "next";
import { pageMetadata } from "../page-metadata";
import Link from "next/link";
import DetailPage from "../components/DetailPage";
import { SUPPORT_EMAIL } from "../site-config";

export const metadata: Metadata = pageMetadata(
  "/contact",
  "개발 의뢰 · AI 코드 수정·완성 | AIWORK 고객지원",
  "AI로 만든 프로그램·앱·웹사이트의 오류 수정, 기능 개선, 출시와 신규 개발을 상담하세요. AIWORK 제품 문의와 구매 상담도 가능합니다.",
);

export default function ContactPage() {
  return (
    <>
      <SearchInfo kind="development" />
      <DetailPage
        active="contact"
        eyebrow="CONTACT AIWORK"
        status="온라인·전화 상담"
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
        <section className="contact-information">
          <div>
            <span className="section-kicker">CONTACT</span>
            <h2>AIWORK 운영 문의</h2>
            <p>평일 업무시간 기준으로 확인 후 순차 답변합니다.</p>
          </div>
          <address>
            <a href="#support">{SUPPORT_EMAIL}</a>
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
