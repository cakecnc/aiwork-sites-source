import Link from "next/link";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="detail-hero" id="main-content">
        <span className="section-kicker">404</span>
        <h1>페이지를 찾을 수 없습니다</h1>
        <Link href="/" prefetch={false} className="primary-button">
          AIWORK 홈으로
        </Link>
      </main>
      <SiteFooter />
    </>
  );
}
