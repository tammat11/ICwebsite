import { useEffect, useState, Suspense, lazy } from 'react';
import { Routes, Route, useLocation, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';

import StatsGrid from './components/StatsGrid';
import ServicesSection from './components/ServicesSection';
import ClientsMarquee from './components/ClientsMarquee';
import ProcessSection from './components/ProcessSection';
import PhilosophySection from './components/PhilosophySection';
import CasesSection from './components/CasesSection';

// Lazy load pages for better performance
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const CareersPage = lazy(() => import('./pages/CareersPage'));
const ContactsPage = lazy(() => import('./pages/ContactsPage'));
const NewsPage = lazy(() => import('./pages/NewsPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));
const SanitaryQuizPage = lazy(() => import('./pages/SanitaryQuizPage'));
const DailyReportPage = lazy(() => import('./pages/DailyReportPage'));
const AdminMapPage = lazy(() => import('./pages/AdminMapPage'));
const SeoLandingPage = lazy(() => import('./pages/SeoLandingPage'));
const InterviewPage = lazy(() => import('./pages/InterviewPage'));
const PstPage = lazy(() => import('./pages/PstPage'));
const PstDashboardPage = lazy(() => import('./pages/PstDashboardPage'));
const TendersPage = lazy(() => import('./pages/TendersPage'));

import Footer from './components/Footer';
import ContactSection from './components/ContactSection';
import AICalculator from './components/AICalculator';
import ScrollProgress from './components/ScrollProgress';
import SeoHead, { KAZAKHSTAN_AREA_SERVED } from './components/SeoHead';
import { getSeoLanding } from './data/seoLandings';
import { buildBreadcrumbSchema, SITE_URL } from './utils/seo';

const VERSION_CHECK_STORAGE_KEY = 'ic-group-version-auto-reload';
const VERSION_CHECK_INTERVAL_MS = 60_000;

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      setTimeout(() => {
        const element = document.getElementById(hash.replace('#', ''));
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

function VersionRefreshGuard() {
  const location = useLocation();

  useEffect(() => {
    if (import.meta.env.DEV) return;

    const currentVersion = String(import.meta.env.VITE_APP_BUILD_ID || '').trim();
    if (!currentVersion) return;
    const isPstRoute = location.pathname === '/pst';

    let disposed = false;

    const checkVersion = async () => {
      try {
        const response = await fetch(`/version.json?ts=${Date.now()}`, {
          cache: 'no-store',
          headers: {
            'cache-control': 'no-cache',
            pragma: 'no-cache',
          },
        });

        if (!response.ok) return;

        const payload = (await response.json()) as { version?: string };
        const remoteVersion = String(payload?.version || '').trim();

        if (!remoteVersion || disposed) return;

        if (remoteVersion === currentVersion) {
          const reloadedVersion = window.sessionStorage.getItem(VERSION_CHECK_STORAGE_KEY);
          if (reloadedVersion) {
            window.sessionStorage.removeItem(VERSION_CHECK_STORAGE_KEY);
          }
          return;
        }

        const alreadyReloadedFor = window.sessionStorage.getItem(VERSION_CHECK_STORAGE_KEY);
        if (alreadyReloadedFor === remoteVersion) return;

        window.sessionStorage.setItem(VERSION_CHECK_STORAGE_KEY, remoteVersion);
        window.location.reload();
      } catch (error) {
        console.warn('Version check failed', error);
      }
    };

    checkVersion();
    const intervalId = window.setInterval(checkVersion, VERSION_CHECK_INTERVAL_MS);

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkVersion();
      }
    };

    const handleFocus = () => {
      if (isPstRoute) {
        checkVersion();
      }
    };

    if (isPstRoute) {
      document.addEventListener('visibilitychange', handleVisibilityChange);
      window.addEventListener('focus', handleFocus);
    }

    return () => {
      disposed = true;
      window.clearInterval(intervalId);
      if (isPstRoute) {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
        window.removeEventListener('focus', handleFocus);
      }
    };
  }, [location.pathname]);

  return null;
}

function App() {
  useEffect(() => {
    console.log('App initialized on', window.location.href);
  }, []);

  const location = useLocation();
  const [isCalcOpen, setCalcOpen] = useState(false);
  const isTenderRoute = location.pathname === '/tenders' || location.pathname.startsWith('/tenders/');
  const isPstRoute = location.pathname === '/pst' || location.pathname === '/pst-dashboard';

  return (
    <>
      <VersionRefreshGuard />
      <ScrollProgress />
      <ScrollToTop />
      {location.pathname !== '/admin' && location.pathname !== '/admin/map' && !isTenderRoute && !isPstRoute && <Navbar onCalcOpen={() => setCalcOpen(true)} />}
      <Suspense fallback={
        <div className="fixed inset-0 bg-white z-[999] flex items-center justify-center transition-opacity duration-500">
          <div className="w-10 h-10 border-2 border-brand-green/20 border-t-brand-green rounded-full animate-spin" />
        </div>
      }>
        <Routes location={location}>
          <Route path="/" element={<Home onCalcOpen={() => setCalcOpen(true)} />} />
          <Route path="/services" element={<ServicesPage onCalcOpen={() => setCalcOpen(true)} />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/news" element={<NewsPage onCalcOpen={() => setCalcOpen(true)} />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="/interview" element={<InterviewPage />} />
          <Route path="/tenders" element={<TendersPage />} />
          <Route path="/tenders/:id" element={<TendersPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/admin/map" element={<AdminMapPage />} />
          <Route path="/training/sanitary" element={<SanitaryQuizPage />} />
          <Route path="/reports/daily" element={<DailyReportPage />} />
          <Route path="/pst" element={<PstPage />} />
          <Route path="/pst-dashboard" element={<PstDashboardPage />} />
          <Route path="/kliningovaya-kompaniya-almaty" element={<SeoLandingPage landing={getSeoLanding('/kliningovaya-kompaniya-almaty')!} onCalcOpen={() => setCalcOpen(true)} />} />
          <Route path="/kliningovaya-kompaniya-astana" element={<SeoLandingPage landing={getSeoLanding('/kliningovaya-kompaniya-astana')!} onCalcOpen={() => setCalcOpen(true)} />} />
          <Route path="/klining-ofisov" element={<SeoLandingPage landing={getSeoLanding('/klining-ofisov')!} onCalcOpen={() => setCalcOpen(true)} />} />
          <Route path="/generalnaya-uborka" element={<SeoLandingPage landing={getSeoLanding('/generalnaya-uborka')!} onCalcOpen={() => setCalcOpen(true)} />} />
          <Route path="/poslestroitelnaya-uborka" element={<SeoLandingPage landing={getSeoLanding('/poslestroitelnaya-uborka')!} onCalcOpen={() => setCalcOpen(true)} />} />
          <Route path="/moyka-vitrazhey" element={<SeoLandingPage landing={getSeoLanding('/moyka-vitrazhey')!} onCalcOpen={() => setCalcOpen(true)} />} />
          <Route path="/klining-ofisov-almaty" element={<SeoLandingPage landing={getSeoLanding('/klining-ofisov-almaty')!} onCalcOpen={() => setCalcOpen(true)} />} />
          <Route path="/klining-ofisov-astana" element={<SeoLandingPage landing={getSeoLanding('/klining-ofisov-astana')!} onCalcOpen={() => setCalcOpen(true)} />} />
        </Routes>
      </Suspense>
      <AICalculator isOpen={isCalcOpen} onClose={() => setCalcOpen(false)} />
      <div className="noise-overlay" />
    </>
  );
}

function Home({ onCalcOpen }: { onCalcOpen: () => void }) {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'Какие услуги предоставляет клининговая компания IC Group?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'IC Group выполняет профессиональный клининг офисов, торговых и коммерческих объектов, генеральную уборку, послестроительную уборку, мойку витражей, химчистку и специализированные работы для бизнеса.',
        },
      },
      {
        '@type': 'Question',
        name: 'В каких городах работает клининговая компания IC Group?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Компания работает по Казахстану и обслуживает объекты бизнеса в Алматы, Астане и других городах страны.',
        },
      },
      {
        '@type': 'Question',
        name: 'Как заказать клининг для офиса или коммерческого объекта?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Оставьте заявку на сайте или свяжитесь с отделом продаж IC Group. Команда уточнит тип объекта, площадь, график работ и подготовит коммерческое предложение.',
        },
      },
    ],
  };

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'CleaningService',
    '@id': `${SITE_URL}/#service`,
    name: 'IC Group',
    url: `${SITE_URL}/`,
    image: `${SITE_URL}/logo_IC_group.png`,
    serviceType: [
      'Профессиональный клининг',
      'Клининг офисов',
      'Генеральная уборка',
      'Послестроительная уборка',
      'Мойка витражей',
      'Химчистка',
    ],
    areaServed: KAZAKHSTAN_AREA_SERVED,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Ауэзовский район, 8-й микрорайон, 55а',
      addressLocality: 'Алматы',
      postalCode: '050006',
      addressCountry: 'KZ',
    },
    telephone: '+7 777 008 73 60',
    email: 'sales@ic-group.kz',
    provider: {
      '@id': `${SITE_URL}#organization`,
    },
  };

  const homeBreadcrumbSchema = buildBreadcrumbSchema([
    { name: 'Главная', path: '/' },
  ]);

  return (
    <div className="min-h-screen bg-white relative selection:bg-brand-green/20 overflow-x-hidden w-full">
      <SeoHead
        title="Клининговая компания в Казахстане | IC Group"
        description="IC Group — клининговая компания для бизнеса в Казахстане. Профессиональный клининг офисов, генеральная и послестроительная уборка, мойка витражей и химчистка."
        path="/"
        keywords="клининговая компания, клининг казахстан, клининг алматы, клининг астана, клининг офисов, генеральная уборка, послестроительная уборка"
        schema={[localBusinessSchema, faqSchema, homeBreadcrumbSchema]}
      />

      {/* Global background elements removed for maximum cleanliness and performance */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-white" />

      <main className="relative z-10 w-full">
        <Hero onCalcOpen={onCalcOpen} />

        <StatsGrid />
        <ClientsMarquee />
        <ServicesSection />

        <ProcessSection />
        <CasesSection />
        <section className="py-16 md:py-24 bg-[#f6f7f3] border-y border-black/5">
          <div className="max-w-7xl mx-auto px-6 grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <span className="section-eyebrow mb-5">
                <span className="h-2 w-2 rounded-full bg-brand-green" />
                Системный клининг
              </span>
              <h2 className="section-header max-w-3xl">
                КЛИНИНГОВАЯ КОМПАНИЯ
                <span className="block text-brand-green"> ДЛЯ БИЗНЕСА В КАЗАХСТАНЕ</span>
              </h2>
              <p className="section-copy mt-6 max-w-3xl">
                IC Group — клининговая компания, которая обслуживает офисы, торговые объекты, банки, промышленные площадки и коммерческую недвижимость. Мы выстраиваем клининг как управляемую систему: аудит объекта, регламенты, запуск команды, контроль качества и понятную отчётность для клиента.
              </p>
              <p className="section-copy mt-4 max-w-3xl">
                Для бизнеса это означает не просто уборку, а стабильный сервис без срывов. Если вам нужна клининговая компания в Алматы, Астане или в других городах Казахстана, IC Group может закрыть ежедневный клининг, генеральную уборку, послестроительную уборку, мойку витражей и другие специализированные работы.
              </p>
            </div>

            <div className="rounded-[32px] bg-white border border-black/6 p-6 md:p-8 shadow-[0_18px_50px_rgba(26,29,30,0.06)]">
              <h3 className="text-2xl font-bold uppercase tracking-tight text-brand-dark">Частые запросы клиентов</h3>
              <div className="mt-6 space-y-5">
                <div>
                  <h4 className="text-base font-bold text-brand-dark">Клининг офисов</h4>
                  <p className="mt-2 text-sm leading-relaxed text-brand-dark/60">Ежедневное обслуживание офисных пространств, бизнес-центров и корпоративных помещений.</p>
                </div>
                <div>
                  <h4 className="text-base font-bold text-brand-dark">Генеральная уборка</h4>
                  <p className="mt-2 text-sm leading-relaxed text-brand-dark/60">Глубокая уборка с проработкой сложных зон, мебели, стекла и инженерных поверхностей.</p>
                </div>
                <div>
                  <h4 className="text-base font-bold text-brand-dark">Послестроительная уборка</h4>
                  <p className="mt-2 text-sm leading-relaxed text-brand-dark/60">Удаление строительной пыли, следов ремонта и подготовка объекта к запуску.</p>
                </div>
                <div>
                  <h4 className="text-base font-bold text-brand-dark">Клининговая компания в Алматы, Астане и регионах РК</h4>
                  <p className="mt-2 text-sm leading-relaxed text-brand-dark/60">Центральный офис IC Group расположен в Алматы, а операционные команды и супервайзеры обслуживают коммерческие объекты в Астане, Шымкенте, Караганде и других городах Казахстана.</p>
                </div>
              </div>
              <div className="mt-8 grid gap-3">
                <Link to="/kliningovaya-kompaniya-almaty" className="flex items-center justify-between rounded-[20px] bg-[#f6f7f3] px-5 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-brand-dark transition-colors hover:bg-brand-green hover:text-white">
                  <span>Клининговая компания в Алматы</span>
                  <span>01</span>
                </Link>
                <Link to="/kliningovaya-kompaniya-astana" className="flex items-center justify-between rounded-[20px] bg-[#f6f7f3] px-5 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-brand-dark transition-colors hover:bg-brand-green hover:text-white">
                  <span>Клининговая компания в Астане</span>
                  <span>02</span>
                </Link>
                <Link to="/klining-ofisov" className="flex items-center justify-between rounded-[20px] bg-[#f6f7f3] px-5 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-brand-dark transition-colors hover:bg-brand-green hover:text-white">
                  <span>Клининг офисов</span>
                  <span>03</span>
                </Link>
                <Link to="/generalnaya-uborka" className="flex items-center justify-between rounded-[20px] bg-[#f6f7f3] px-5 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-brand-dark transition-colors hover:bg-brand-green hover:text-white">
                  <span>Генеральная уборка</span>
                  <span>04</span>
                </Link>
                <Link to="/poslestroitelnaya-uborka" className="flex items-center justify-between rounded-[20px] bg-[#f6f7f3] px-5 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-brand-dark transition-colors hover:bg-brand-green hover:text-white">
                  <span>Послестроительная уборка</span>
                  <span>05</span>
                </Link>
                <Link to="/moyka-vitrazhey" className="flex items-center justify-between rounded-[20px] bg-[#f6f7f3] px-5 py-4 text-sm font-semibold uppercase tracking-[0.18em] text-brand-dark transition-colors hover:bg-brand-green hover:text-white">
                  <span>Мойка витражей</span>
                  <span>06</span>
                </Link>
              </div>
            </div>
          </div>
        </section>


        <PhilosophySection />

        <ContactSection onCalcOpen={onCalcOpen} />
      </main>

      <Footer onCalcOpen={onCalcOpen} />

      <style>{`
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .animate-marquee { animation: marquee 25s linear infinite; }
        .animate-marquee-reverse { animation: marquee 30s linear infinite reverse; }
      `}</style>
    </div>
  );
}

export default App;
