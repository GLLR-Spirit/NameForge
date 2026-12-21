import React, { useEffect, useState } from 'react';
import { useGeneratorLocalization } from '../hooks/useGeneratorLocalization';
import { ALL_GENERATORS_LIST } from '../data/generators';
import { GeneratorId } from '../types';
import { Logo } from './Logo';
import { getAppSettings, subscribeToSettings, SUPPORTED_LANGUAGES } from '../services/settings';
import { getTranslations } from '../i18n';
import { ShieldAlert, Facebook, Globe } from 'lucide-react';
import { getEnhancementsLabels } from '../i18n/enhancementsLabels';
import { canonicalLanguage, resolveCanonicalLocale } from '../i18n/localeRegistry';
import { CATALOG_MANIFEST } from '../data/catalog/catalogManifest';

interface FooterProps {
  onNavigate: (view: string, generatorId?: GeneratorId) => void;
  currentView: string;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, currentView }) => {
  const { shortTitle: getLocalizedGeneratorShortTitle } = useGeneratorLocalization();
  const [settings, setSettings] = useState(getAppSettings());

  useEffect(() => subscribeToSettings(setSettings), []);

  const t = getTranslations(settings.language).footer;
  const footerLabels: Record<string, { studio: string; favorites: string; catalog: string; home: string; all: string; names: string; generators: string; styles: string; free: string }> = {
    fr: { studio: 'Studio de style (Unicode & Canvas)', favorites: 'Favoris et notes', catalog: 'Catalogue', home: 'Accueil', all: 'Tous les générateurs', names: 'Mes noms', generators: 'Générateurs', styles: 'Styles', free: '100 % gratuit et local' },
    en: { studio: 'Style Studio (Unicode & Canvas)', favorites: 'Favorites & Notes', catalog: 'Catalog', home: 'Home', all: 'All generators', names: 'My names', generators: 'Generators', styles: 'Styles', free: '100% free & local' },
    ar: { studio: 'استوديو الأنماط (Unicode وCanvas)', favorites: 'المفضلة والملاحظات', catalog: 'الفهرس', home: 'الرئيسية', all: 'جميع المولدات', names: 'أسمائي', generators: 'مولدات الأسماء', styles: 'الأنماط', free: 'مجاني ومحلي 100٪' },
    es: { studio: 'Estudio de estilo (Unicode y Canvas)', favorites: 'Favoritos y notas', catalog: 'Catálogo', home: 'Inicio', all: 'Todos los generadores', names: 'Mis nombres', generators: 'Generadores', styles: 'Estilos', free: '100 % gratis y local' },
    de: { studio: 'Style-Studio (Unicode & Canvas)', favorites: 'Favoriten & Notizen', catalog: 'Katalog', home: 'Startseite', all: 'Alle Generatoren', names: 'Meine Namen', generators: 'Generatoren', styles: 'Stile', free: '100 % kostenlos & lokal' },
    it: { studio: 'Studio Stile (Unicode e Canvas)', favorites: 'Preferiti e note', catalog: 'Catalogo', home: 'Home', all: 'Tutti i generatori', names: 'I miei nomi', generators: 'Generatori', styles: 'Stili', free: '100% gratuito e locale' },
    pt: { studio: 'Estúdio de estilo (Unicode & Canvas)', favorites: 'Favoritos e notas', catalog: 'Catálogo', home: 'Início', all: 'Todos os geradores', names: 'Meus nomes', generators: 'Geradores', styles: 'Estilos', free: '100% gratuito e local' },
    tr: { studio: 'Stil Stüdyosu (Unicode & Canvas)', favorites: 'Favoriler ve Notlar', catalog: 'Katalog', home: 'Ana sayfa', all: 'Tüm oluşturucular', names: 'İsimlerim', generators: 'Oluşturucular', styles: 'Stiller', free: '%100 ücretsiz ve yerel' },
    ja: { studio: 'スタイルスタジオ (Unicode & Canvas)', favorites: 'お気に入りとメモ', catalog: 'カタログ', home: 'ホーム', all: 'すべてのジェネレーター', names: 'マイネーム', generators: 'ジェネレーター', styles: 'スタイル', free: '完全無料・ローカル' },
    ko: { studio: '스타일 스튜디오 (Unicode & Canvas)', favorites: '즐겨찾기 및 메모', catalog: '카탈로그', home: '홈', all: '모든 생성기', names: '내 이름', generators: '생성기', styles: '스타일', free: '100% 무료 및 로컬' },
    nl: { studio: 'Stijlstudio (Unicode & Canvas)', favorites: 'Favorieten en notities', catalog: 'Catalogus', home: 'Home', all: 'Alle generatoren', names: 'Mijn namen', generators: 'Generatoren', styles: 'Stijlen', free: '100% gratis en lokaal' },
    pl: { studio: 'Studio stylu (Unicode i Canvas)', favorites: 'Ulubione i notatki', catalog: 'Katalog', home: 'Strona główna', all: 'Wszystkie generatory', names: 'Moje nazwy', generators: 'Generatory', styles: 'Style', free: '100% bezpłatnie i lokalnie' },
    id: { studio: 'Studio Gaya (Unicode & Canvas)', favorites: 'Favorit & Catatan', catalog: 'Katalog', home: 'Beranda', all: 'Semua generator', names: 'Nama saya', generators: 'Generator', styles: 'Gaya', free: '100% gratis dan lokal' },
    zh: { studio: '样式工作室 (Unicode 与 Canvas)', favorites: '收藏与备注', catalog: '目录', home: '首页', all: '所有生成器', names: '我的名称', generators: '生成器', styles: '样式', free: '100% 免费且本地运行' },
    ru: { studio: 'Студия стилей (Unicode и Canvas)', favorites: 'Избранное и заметки', catalog: 'Каталог', home: 'Главная', all: 'Все генераторы', names: 'Мои имена', generators: 'Генераторы', styles: 'Стили', free: 'Бесплатно и локально на 100%' },
    hi: { studio: 'स्टाइल स्टूडियो (Unicode और Canvas)', favorites: 'पसंदीदा और नोट्स', catalog: 'कैटलॉग', home: 'होम', all: 'सभी जनरेटर', names: 'मेरे नाम', generators: 'जनरेटर', styles: 'शैलियाँ', free: '100% मुफ़्त और स्थानीय' },
  };
  const canonicalLang = resolveCanonicalLocale(settings.language);
  const labels = footerLabels[canonicalLanguage(canonicalLang)] || footerLabels.en;
  const currentLangMeta = SUPPORTED_LANGUAGES.find((language) => language.code === settings.language) || SUPPORTED_LANGUAGES[0];

  const fantasyGens = ALL_GENERATORS_LIST.filter((g) => g.category === 'fantasy').slice(0, 5);
  const businessGens = ALL_GENERATORS_LIST.filter((g) => g.category === 'business').slice(0, 5);
  const creativeGens = ALL_GENERATORS_LIST.filter((g) => g.category === 'creative').slice(0, 5);

  return (
    <footer
      lang={settings.language}
      dir={currentLangMeta.dir}
      className="nf-site-footer nf-band-espresso border-t-2 border-[#ad7952]/45 py-16 mt-20 text-[#cbb99d]"
    >
      <div className="nf-container">
        <div className="nf-footer-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-12">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-1 space-y-4">
            <button
              onClick={() => onNavigate('home')}
              className="cursor-pointer text-start focus:outline-none"
            >
              <Logo size="lg" variant="inverted" />
            </button>
            <p className="text-xs text-[#cbb99d] leading-relaxed max-w-sm">
              {t.tagline}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href="https://web.facebook.com/profile.php?id=61593116982219"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook — NameForge"
                className="nf-footer-social-link inline-flex items-center gap-2 rounded-[var(--nf-radius-md)] border border-[#e9ddc9]/22 bg-[#301f17] px-3 py-1.5 text-xs font-semibold text-[#f5efe5] transition hover:border-[#c99364]"
              >
                <Facebook className="h-3.5 w-3.5 text-[#dfa978]" aria-hidden="true" />
                <span>Facebook</span>
                <span className="sr-only"> — NameForge</span>
              </a>
            </div>

            <div className="font-mono text-[11px] text-[#dfa978] font-medium pt-1">
              {CATALOG_MANIFEST.totalCategories.toLocaleString(settings.language === 'fr' ? 'fr-FR' : 'en-US')} {labels.generators} · {getTranslations(settings.language).hero.fastStatStyles} · {labels.free}
            </div>

            {/* Legal Notice */}
            <div className="pt-3.5 border-t border-[#e9ddc9]/14 text-[11px] text-[#b7a387] leading-relaxed flex items-start gap-2 max-w-md">
              <ShieldAlert className="w-4 h-4 text-[#9fad8d] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{t.legalNote}</span>
            </div>
          </div>

          {/* Fantasy Column */}
          <div>
            <h2 className="nf-footer-heading nf-stamp-kicker text-[11px] text-[#f5efe5] mb-4 pb-2 border-b border-[#e9ddc9]/18">
              {t.exploreTitle}
            </h2>
            <ul className="space-y-2.5 text-xs">
              {fantasyGens.map((gen) => (
                <li key={gen.id}>
                  <button
                    onClick={() => onNavigate('generator-detail', gen.id)}
                    className="text-[#cbb99d] hover:text-[#f5efe5] transition cursor-pointer text-start"
                  >
                    {getLocalizedGeneratorShortTitle(gen.id, settings.language, gen.shortTitle)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Business Column */}
          <div>
            <h2 className="nf-footer-heading nf-stamp-kicker text-[11px] text-[#f5efe5] mb-4 pb-2 border-b border-[#e9ddc9]/18">
              {t.businessTitle}
            </h2>
            <ul className="space-y-2.5 text-xs">
              {businessGens.map((gen) => (
                <li key={gen.id}>
                  <button
                    onClick={() => onNavigate('generator-detail', gen.id)}
                    className="text-[#cbb99d] hover:text-[#f5efe5] transition cursor-pointer text-start"
                  >
                    {getLocalizedGeneratorShortTitle(gen.id, settings.language, gen.shortTitle)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Creative & Tools Column */}
          <div>
            <h2 className="nf-footer-heading nf-stamp-kicker text-[11px] text-[#f5efe5] mb-4 pb-2 border-b border-[#e9ddc9]/18">
              {t.creativeTitle}
            </h2>
            <ul className="space-y-2.5 text-xs mb-6">
              {creativeGens.map((gen) => (
                <li key={gen.id}>
                  <button
                    onClick={() => onNavigate('generator-detail', gen.id)}
                    className="text-[#cbb99d] hover:text-[#f5efe5] transition cursor-pointer text-start"
                  >
                    {getLocalizedGeneratorShortTitle(gen.id, settings.language, gen.shortTitle)}
                  </button>
                </li>
              ))}
            </ul>

            <h2 className="nf-footer-heading nf-stamp-kicker text-[11px] text-[#f5efe5] mb-3 pb-1.5 border-b border-[#e9ddc9]/18">
              {t.toolsTitle}
            </h2>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  onClick={() => onNavigate('style-studio')}
                  className="hover:underline transition cursor-pointer text-[#dfa978] font-semibold"
                >
                  {labels.studio}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('my-names')}
                  className="text-[#cbb99d] hover:text-[#f5efe5] transition cursor-pointer"
                >
                  {labels.favorites}
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('categories')}
                  className="text-[#cbb99d] hover:text-[#f5efe5] transition cursor-pointer"
                >
                  {labels.all} ({CATALOG_MANIFEST.totalCategories.toLocaleString(settings.language === 'fr' ? 'fr-FR' : 'en-US')})
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('categories')}
                  className="text-[#cbb99d] hover:text-[#f5efe5] transition cursor-pointer"
                >
                  {settings.language === 'fr'
                    ? `Catégories (${CATALOG_MANIFEST.totalCategories.toLocaleString('fr-FR')})`
                    : `Categories (${CATALOG_MANIFEST.totalCategories.toLocaleString('en-US')})`}
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Language & Generator Compatibility Notice */}
        <div
          data-testid="footer-language-notice"
          className="py-4 mb-6 border-y border-[#e9ddc9]/14 text-xs text-[#cbb99d] flex items-start gap-2.5 leading-relaxed"
        >
          <Globe className="w-4 h-4 text-[#9fad8d] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{getEnhancementsLabels(settings.language).compatibility.footerNotice}</span>
        </div>

        {/* Bottom Colophon Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-[#b7a387] gap-4">
          <div className="font-mono text-[11px]">
            © {new Date().getFullYear()} NameForge · {t.rights}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <button
              onClick={() => onNavigate('home')}
              aria-current={currentView === 'home' ? 'page' : undefined}
              className={`nf-footer-link transition cursor-pointer ${
                currentView === 'home'
                  ? 'text-[#dfa978] font-bold'
                  : 'text-[#cbb99d] hover:text-[#f5efe5]'
              }`}
            >
              {labels.home}
            </button>
            <button
              onClick={() => onNavigate('categories')}
              aria-current={currentView === 'categories' ? 'page' : undefined}
              className={`nf-footer-link transition cursor-pointer ${
                currentView === 'categories'
                  ? 'text-[#dfa978] font-bold'
                  : 'text-[#cbb99d] hover:text-[#f5efe5]'
              }`}
            >
              {labels.all}
            </button>
            <button
              onClick={() => onNavigate('categories')}
              aria-current={currentView === 'categories' ? 'page' : undefined}
              className={`nf-footer-link transition cursor-pointer ${
                currentView === 'categories'
                  ? 'text-[#dfa978] font-bold'
                  : 'text-[#cbb99d] hover:text-[#f5efe5]'
              }`}
            >
              {settings.language === 'fr' ? 'Catégories' : 'Categories'}
            </button>
            <button
              onClick={() => onNavigate('my-names')}
              aria-current={currentView === 'my-names' ? 'page' : undefined}
              className={`nf-footer-link transition cursor-pointer ${
                currentView === 'my-names'
                  ? 'text-[#dfa978] font-bold'
                  : 'text-[#cbb99d] hover:text-[#f5efe5]'
              }`}
            >
              {labels.names}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
