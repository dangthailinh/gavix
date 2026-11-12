import Link from "next/link";
import { ArrowRight, Code2, Gamepad2, Users } from "lucide-react";
import { type Locale, words } from "@/lib/i18n";
import { Brand } from "./brand";
export function InfoPage({
  locale,
  page,
}: {
  locale: Locale;
  page: "about" | "community" | "privacy" | "terms";
}) {
  const t = words(locale);
  if (page === "privacy" || page === "terms")
    return (
      <article className="prose-page content-width">
        <span className="eyebrow">GAVIX · {t.beta}</span>
        <h1>{t[page]}</h1>
        {locale === "vi" ? (
          <>
            <p>
              Thông tin cho bản phát triển, chưa phải bản dịch vụ mở công khai.
              Chính sách đầy đủ và thông tin đơn vị vận hành cần được hoàn thiện
              trước khi ra mắt.
            </p>
            {page === "privacy" ? (
              <>
                <h2>Dữ liệu tài khoản</h2>
                <p>
                  Khi kết nối đăng nhập, GAVIX lưu mã định danh từ
                  Google/GitHub, email đã xác minh nếu có, tên hiển thị, hồ sơ
                  và phiên đăng nhập. GAVIX không yêu cầu mật khẩu Google/GitHub
                  và không lưu access token của nhà cung cấp sau khi đăng nhập.
                </p>
                <h2>Dữ liệu trên thiết bị</h2>
                  <p>
                    Với tài khoản email, GAVIX lưu email và bản băm Argon2 của mật khẩu,
                    không lưu mật khẩu dạng rõ. Cloudflare Turnstile xử lý tín hiệu trình duyệt
                    và địa chỉ IP để chống bot ở các biểu mẫu tài khoản.
                  </p>
                <p>
                  Cookie phiên dùng để duy trì đăng nhập và bảo vệ yêu cầu. Tệp
                  ZIP và ảnh chọn trong Creator Studio chỉ được dùng trên thiết
                  bị ở giai đoạn này. Bản thông tin xuất ra được lưu trong thư
                  mục tải xuống của bạn.
                </p>
              </>
            ) : (
              <>
                <h2>Nội dung của bạn</h2>
                <p>
                  Chỉ chuẩn bị hoặc chia sẻ game và hình ảnh bạn có quyền sử
                  dụng. Không đưa mã độc, thông tin cá nhân của người khác hoặc
                  nội dung xâm phạm quyền vào game.
                </p>
                <h2>Trạng thái tính năng</h2>
                <p>
                  Phiên bản này chuẩn bị tài khoản và trang game. Phát hành,
                  chơi game, mua bán và thanh toán chưa được mở.
                </p>
              </>
            )}
          </>
        ) : (
          <>
            <p>
              Information for the development preview, before public service
              launch. Full policies and operator details must be finalized
              before launch.
            </p>
            {page === "privacy" ? (
              <>
                <h2>Account data</h2>
                <p>
                  Once connected, GAVIX stores your Google/GitHub identity,
                  verified email if available, display name, profile and
                  session. GAVIX does not ask for your provider password or
                  retain provider access tokens after sign-in.
                </p>
                <h2>On your device</h2>
                  <p>
                    Email accounts store your email and an Argon2 password hash, never a
                    plaintext password. Cloudflare Turnstile processes browser signals
                    and your IP address to protect account forms from bots.
                  </p>
                <p>
                  Session cookies maintain sign-in and protect requests. ZIP
                  files and cover images selected in Creator Studio remain on
                  your device in this phase. Exported information is saved to
                  your downloads.
                </p>
              </>
            ) : (
              <>
                <h2>Your content</h2>
                <p>
                  Only prepare or share games and images you have permission to
                  use. Do not include malicious code, other people’s private
                  information or infringing content.
                </p>
                <h2>Feature availability</h2>
                <p>
                  This preview prepares accounts and game pages. Publishing,
                  game playback, purchases and payments are not open yet.
                </p>
              </>
            )}
          </>
        )}
      </article>
    );
  return (
    <div className="info-page content-width">
      <section className="info-hero">
        <Brand locale={locale} large />
        <span className="eyebrow">PLAY. CREATE. CONNECT.</span>
        <h1>{page === "about" ? t.aboutTitle : t.communityTitle}</h1>
        <p>{page === "about" ? t.aboutText : t.communityText}</p>
        <div className="info-actions">
          <Link className="button primary" href={`/${locale}/studio`}>
            {t.creatorCta}
            <ArrowRight size={16} />
          </Link>
          <Link className="button secondary" href={`/${locale}`}>
            {t.store}
          </Link>
        </div>
      </section>
      <div className="info-features">
        {[
          { icon: Gamepad2, title: t.aboutStep1, text: t.aboutDesc1 },
          { icon: Code2, title: t.aboutStep2, text: t.aboutDesc2 },
          { icon: Users, title: t.aboutStep3, text: t.aboutDesc3 },
        ].map((item, i) => (
          <article key={item.title}>
            <span className="feature-number">0{i + 1}</span>
            <item.icon size={35} strokeWidth={1.3} />
            <h2>{item.title}</h2>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
      <p className="roadmap-note">
        <span className="status-dot" />
        {t.phase} · {t.earlyText}
      </p>
    </div>
  );
}
