"use client";

import Link from "next/link";
import { messages } from "../i18n";
import { useSitePreferences } from "../preferences";
import { DONATION_URL, SUPPORT_EMAIL } from "../site-config";
import { gwimunrokLinks, headings, labels, lumiBloomLinks } from "../showcase/copy";

export const shakespeareNotice =
  "As Shakespeare reminds us, “What’s past is prologue.” In that spirit, certain portions of this document have been prepared with reference to AI-assisted materials. All rights, licenses, and editorial responsibility pertaining to this work are retained by its author, SJ.L, Director of Planning.";

export default function SiteFooter() {
  const { locale } = useSitePreferences();
  const lumi = lumiBloomLinks(locale);
  const game = gwimunrokLinks(locale);
  const ui = labels[locale],
    copy = messages[locale],
    text = headings[locale];
  return (
    <footer className="site-foot" id="site-footer">
      <div className="routes" id="digital-tools">
        <a href="/product">{copy.nav.product}</a>
        <a href="/features">{copy.nav.features}</a>
        <a href="/how-to-use">{text.guide}</a>
        <a href="/pricing">{text.pricing}</a>
        <a href="/download">{ui.get}</a>
        <a id="security" href="/security">
          {copy.nav.security}
        </a>
        <a href="/privacy">{ui.privacy}</a>
        <a href="/contact">{copy.nav.contact}</a>
        <a href="/contact/#development">
          {locale === "ko" ? "개발 의뢰" : "Custom development"}
        </a>
        <a href="/research">Research</a>
        <a href="/hashcat">Hashcat</a>
        <a href={DONATION_URL} target="_blank" rel="noopener noreferrer">
          {copy.payments.supportAction} ↗
        </a>
      </div>
      <div className="routes game-links">
        <Link href="/#apps" prefetch={false}>{locale === "ko" ? "앱 소개" : "Our apps"}</Link>
        <a href={game.page} dir="ltr" lang={game.language}>{game.name} · {game.label}</a>
        <a href="/stitch-the-sea/">{locale === "ko" ? "수평선을 꿰매다" : "Stitch the Sea"}</a>
        <a href={lumi.page}>LUMI BLOOM · iOS &amp; Android</a>
        <a href={lumi.store}>App Store ↗</a>
        <a href="/lumi-bloom/ios/">
          iPhone · iPad {locale === "ko" ? "지원" : "Support"}
        </a>
      </div>
      <address>
        주식회사 씨엔씨코퍼레이션 · 사업자등록번호 140-81-50087 · 경기도 부천시
        원미구 부천로198번길 36 (춘의테크노파크 102-208)
        <br />
        <a href="tel:+82806647077">+82-80-664-7077</a> ·{" "}
        <a href="/contact/#support">
          {locale === "ko" ? "제품 문의" : "Product support"}
        </a>{" "}· {SUPPORT_EMAIL}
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
  );
}
