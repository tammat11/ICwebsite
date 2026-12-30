import { ArrowUpRight, Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import Footer from '../components/Footer';
import SeoHead, { KAZAKHSTAN_AREA_SERVED } from '../components/SeoHead';
import Breadcrumbs from '../components/Breadcrumbs';
import type { SeoLanding } from '../data/seoLandings';
import { buildBreadcrumbSchema, SITE_URL } from '../utils/seo';

type SeoLandingPageProps = {
  landing: SeoLanding;
  onCalcOpen?: () => void;
};

const B2B_SECTORS = [
  'Офисы и штаб-квартиры',
  'Бизнес-центры (класса A и B)',
  'Торгово-развлекательные центры (ТРЦ)',
  'Банки и филиальные сети',
  'Ритейл и магазины',
  'Склады и e-com логистика',
  'Промышленные и производственные площадки',
  'Медицинские центры и клиники',
  'Фитнес-клубы и спортивные объекты',
  'Общепит и HoReCa',
  'Школы, университеты и учебные кампусы',
  'Административные и государственные объекты',
];

const B2B_GUARANTEES = [
  { label: 'Бесплатный аудит за 24 часа', detail: 'Выезд специалиста на объект, оценка метража, покрытий и расчёт прозрачной сметы.' },
  { label: 'Договор с НДС и ЭСФ', detail: 'Официальная работа с юрлицами, полный пакет закрывающих документов и участие в тендерах.' },
  { label: 'Закреплённый супервайзер и SLA', detail: 'Ежедневный контроль качества по чек-листам и понятная отчётность для заказчика.' },
  { label: 'Гарантированная подмена персонала', detail: 'Штат 5 000 сотрудников в холдинге исключает срывы выходов при отпусках и больничных.' },
  { label: 'Запуск объекта от 3 дней', detail: 'Собственный парк из 500+ единиц спецтехники, сертифицированная химия и региональные бригады по РК.' },
  { label: '19 лет на рынке Казахстана', detail: '4 500 000 м² в ежедневном обслуживании, 500+ корпоративных клиентов и 27% доли рынка B2B.' },
];

const SeoLandingPage = ({ landing, onCalcOpen }: SeoLandingPageProps) => {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: landing.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  const areaServed = landing.path.includes('almaty')
    ? [{ '@type': 'City', name: 'Алматы' }, { '@type': 'Country', name: 'Казахстан' }]
    : landing.path.includes('astana')
      ? [{ '@type': 'City', name: 'Астана' }, { '@type': 'Country', name: 'Казахстан' }]
      : KAZAKHSTAN_AREA_SERVED;

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'CleaningService',
    '@id': `${SITE_URL}${landing.path}#service`,
    name: landing.title,
    description: landing.metaDescription,
    areaServed,
    url: `${SITE_URL}${landing.path}`,
    telephone: '+7 777 008 73 60',
    email: 'sales@ic-group.kz',
    provider: {
      '@id': `${SITE_URL}#organization`,
    },
  };

  const breadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Главная', path: '/' },
    { name: 'Услуги', path: '/services' },
    { name: landing.title, path: landing.path },
  ]);

  return (
    <div className="min-h-screen bg-brand-light text-brand-dark selection:bg-brand-green/20">
      <SeoHead
        title={landing.metaTitle}
        description={landing.metaDescription}
        path={landing.path}
        keywords={landing.keywords}
        schema={[faqSchema, serviceSchema, breadcrumbSchema]}
      />

      <main className="pt-28 md:pt-36 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <Breadcrumbs
            items={[
              { label: 'Услуги', to: '/services' },
              { label: landing.title },
            ]}
          />
          <section className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
            <div>
              <span className="section-eyebrow mb-5">
                <span className="h-2 w-2 rounded-full bg-brand-green" />
                {landing.eyebrow}
              </span>
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tighter leading-[0.92] text-brand-dark uppercase">
                {landing.title}
              </h1>
              <p className="mt-6 text-xl md:text-2xl text-brand-dark/55 font-medium leading-relaxed max-w-3xl">
                {landing.subtitle}
              </p>
              <p className="mt-8 text-base md:text-lg leading-relaxed text-brand-dark/65 max-w-3xl">
                {landing.intro}
              </p>
            </div>

            <div className="rounded-[32px] bg-white border border-black/6 p-6 md:p-8 shadow-[0_18px_50px_rgba(26,29,30,0.06)]">
              <div className="text-[12px] font-semibold uppercase tracking-[0.24em] text-brand-dark/35">Что вы получаете</div>
              <div className="mt-6 space-y-4">
                {landing.checklist.map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-green/12 text-brand-green">
                      <Check size={16} />
                    </div>
                    <p className="text-base leading-relaxed text-brand-dark/70">{item}</p>
                  </div>
                ))}
              </div>
              <button
                onClick={onCalcOpen}
                className="mt-8 inline-flex items-center gap-3 rounded-full bg-brand-dark px-7 py-4 text-sm font-semibold uppercase tracking-[0.24em] text-white transition-colors hover:bg-brand-green"
              >
                Получить консультацию
                <ArrowUpRight size={16} />
              </button>
            </div>
          </section>

          <section className="mt-16 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-[32px] bg-white border border-black/6 p-8 md:p-10 shadow-[0_18px_50px_rgba(26,29,30,0.05)]">
              <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-tight text-brand-dark">
                Как IC Group выстраивает сервис на объекте
              </h2>
              <div className="mt-6 space-y-5">
                {landing.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="text-base md:text-lg leading-relaxed text-brand-dark/65">
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>

            <div className="rounded-[32px] bg-[#f6f7f3] border border-black/6 p-8 md:p-10">
              <h2 className="text-2xl md:text-3xl font-bold uppercase tracking-tight text-brand-dark">
                Полезные переходы
              </h2>
              <div className="mt-6 space-y-3">
                {landing.relatedLinks.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="flex items-center justify-between rounded-[22px] bg-white px-5 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-brand-dark transition-colors hover:bg-brand-green hover:text-white"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight size={16} />
                  </Link>
                ))}
              </div>
            </div>
          </section>

          <section className="mt-16 grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
            <div className="rounded-[32px] bg-white border border-black/6 p-8 md:p-10 shadow-[0_18px_50px_rgba(26,29,30,0.05)]">
              <div className="text-[12px] font-semibold uppercase tracking-[0.24em] text-brand-green">Сегменты B2B</div>
              <h2 className="mt-3 text-2xl md:text-3xl font-bold uppercase tracking-tight text-brand-dark">
                С какими объектами работает IC Group
              </h2>
              <p className="mt-4 text-sm md:text-base leading-relaxed text-brand-dark/65">
                Головной офис расположен в Алматы (8-й микрорайон, 55а), а операционные команды обслуживают корпоративные объекты по всему Казахстану:
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                {B2B_SECTORS.map((sector) => (
                  <span
                    key={sector}
                    className="rounded-full border border-black/8 bg-[#f6f7f3] px-4 py-2 text-xs md:text-sm font-medium text-brand-dark"
                  >
                    {sector}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-[32px] bg-white border border-black/6 p-8 md:p-10 shadow-[0_18px_50px_rgba(26,29,30,0.05)]">
              <div className="text-[12px] font-semibold uppercase tracking-[0.24em] text-brand-green">Стандарты и гарантии</div>
              <h2 className="mt-3 text-2xl md:text-3xl font-bold uppercase tracking-tight text-brand-dark">
                Условия работы по B2B-договору
              </h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {B2B_GUARANTEES.map((item) => (
                  <div key={item.label} className="rounded-[20px] bg-[#f6f7f3] p-4">
                    <h3 className="text-sm font-bold text-brand-dark">{item.label}</h3>
                    <p className="mt-1.5 text-xs md:text-sm leading-relaxed text-brand-dark/65">{item.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="mt-16 rounded-[32px] bg-brand-dark p-8 md:p-10 text-white shadow-[0_24px_70px_rgba(26,29,30,0.16)]">
            <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-tight">
              Частые вопросы
            </h2>
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {landing.faqs.map((faq) => (
                <div key={faq.question} className="rounded-[24px] border border-white/10 bg-white/5 p-6">
                  <h3 className="text-lg font-bold leading-snug">{faq.question}</h3>
                  <p className="mt-3 text-sm md:text-base leading-relaxed text-white/70">{faq.answer}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer onCalcOpen={onCalcOpen} />
    </div>
  );
};

export default SeoLandingPage;
