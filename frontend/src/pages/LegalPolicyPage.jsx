import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, FileText, Mail, ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../components/brand/index.js';
import { formatDocumentTitle } from '../config/brand.js';
import { LEGAL_CONTACT, LEGAL_VERSION, legalDocuments, legalSources } from '../content/legal-documents.js';
import '../styles/legal-policy.css';

const updatedDate = Object.fromEntries(new Intl.DateTimeFormat('vi-VN', {
  weekday: 'long', day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh',
}).formatToParts(new Date(`${LEGAL_VERSION}T00:00:00+07:00`)).map(part => [part.type, part.value]));
const updatedDateLabel = `${updatedDate.weekday}, ngày ${updatedDate.day} tháng ${updatedDate.month} năm ${updatedDate.year}`;

export default function LegalPolicyPage({ policy }) {
  const document = legalDocuments[policy];
  const Icon = policy === 'privacy' ? ShieldCheck : FileText;
  useEffect(() => { window.document.title = formatDocumentTitle(document.title); }, [document.title]);
  return <div className="legal-page">
    <a className="legal-skip" href="#legal-content">Đến nội dung chính</a>
    <header className="legal-header">
      <BrandLogo to="/" size="sm" />
      <Link to="/register"><ArrowLeft size={17} aria-hidden="true" /> Đăng ký tài khoản</Link>
    </header>
    <main id="legal-content" tabIndex={-1} className="legal-main">
      <header className="legal-intro">
        <span className="legal-eyebrow"><Icon size={20} aria-hidden="true" /> Thông tin pháp lý · Bản thử nghiệm</span>
        <h1>{document.title}</h1>
        <p>{document.description}</p>
        <p className="legal-version">Cập nhật: <time dateTime={LEGAL_VERSION}>{updatedDateLabel}</time></p>
        <nav className="legal-tabs" aria-label="Văn bản pháp lý">
          <Link to="/terms" aria-current={policy === 'terms' ? 'page' : undefined}>Điều khoản dịch vụ</Link>
          <Link to="/privacy" aria-current={policy === 'privacy' ? 'page' : undefined}>Chính sách bảo mật</Link>
        </nav>
      </header>
      <div className="legal-layout">
        <nav className="legal-toc" aria-label="Mục lục">
          <strong>Trong trang này</strong>
          <ol role="list">{document.sections.map((section, index) => <li key={section.id}>
            <a href={`#${section.id}`}><span className="legal-toc-number" aria-hidden="true">{index + 1}</span><span>{section.title}</span></a>
          </li>)}</ol>
          <a href="#legal-contact">Liên hệ NestHub</a>
        </nav>
        <article className="legal-article" aria-label={document.title}>
          <aside className="legal-summary" aria-label="Điểm cần lưu ý">
            <h2>Điểm cần lưu ý</h2>
            <ul>{document.highlights.map(text => <li key={text}>{text}</li>)}</ul>
          </aside>
          {document.sections.map((section, index) => <section id={section.id} key={section.id} className="legal-section" tabIndex={-1}>
            <h2>{index + 1}. {section.title}</h2>
            {section.paragraphs.map((text, paragraph) => <p key={paragraph}>{text}</p>)}
          </section>)}
          <section id="legal-contact" className="legal-section legal-contact" tabIndex={-1}>
            <h2>Liên hệ và yêu cầu hỗ trợ</h2>
            <p>Đơn vị vận hành: <strong>{LEGAL_CONTACT.operator}</strong> · Dự án HL-RCS.</p>
            <a href={`mailto:${LEGAL_CONTACT.email}`}><Mail size={18} aria-hidden="true" /> {LEGAL_CONTACT.email}</a>
            <p>Khi phản ánh, hãy ghi mã bài, bình luận hoặc hồ sơ liên quan; không gửi mật khẩu hay mã OTP.</p>
          </section>
          <section className="legal-section legal-sources">
            <h2>Văn bản pháp luật tham chiếu</h2>
            <p>Nội dung được biên soạn theo nghiệp vụ hiện tại của dự án và tham chiếu các văn bản dưới đây, cùng các sửa đổi, bổ sung áp dụng. Quy định pháp luật bắt buộc được ưu tiên khi có khác biệt.</p>
            <ul>{legalSources.map(source => <li key={source.href}><a href={source.href} target="_blank" rel="noopener noreferrer">{source.title}<span className="legal-sr-only"> (mở tab mới)</span></a></li>)}</ul>
          </section>
        </article>
      </div>
    </main>
    <footer className="legal-footer">© 2026 NestHub · <Link to="/terms">Điều khoản dịch vụ</Link> · <Link to="/privacy">Chính sách bảo mật</Link></footer>
  </div>;
}
