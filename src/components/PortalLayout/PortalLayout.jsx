import PortalAssistant from '../PortalAssistant';
import { portalAssistantApi } from '../../services/portalApi';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard, Menu, X, UserRound, Receipt, Download } from 'lucide-react';
import { useState } from 'react';
import { usePortalAuth } from '../../context/PortalAuthContext';
import BrandLogo from '../BrandLogo/BrandLogo';
import { LanguageSwitch, usePortalI18n } from '../../i18n/portalI18n';
import { promptInstall, useInstallPrompt } from '../../pwa';
import './PortalLayout.css';

export default function PortalLayout({ children }) {
  const { client, logout } = usePortalAuth();
  const { t, lang } = usePortalI18n();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const { canInstall, showIosHint, installed } = useInstallPrompt();
  const [iosHintOpen, setIosHintOpen] = useState(false);
  const showInstall = !installed && (canInstall || showIosHint);

  const handleInstall = () => {
    if (canInstall) {
      setMenuOpen(false);
      promptInstall();
    } else {
      setIosHintOpen((v) => !v);
    }
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/portal/login', { replace: true });
  };

  return (
    <div className="portal-shell">
      <header className="portal-topbar">
        <Link to="/portal" className="portal-brand">
          <BrandLogo compact />
          <span>{t('layout.portal')}</span>
        </Link>

        <button
          className="portal-menu-toggle"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={t('layout.toggleMenu')}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={`portal-topbar-actions ${menuOpen ? 'is-open' : ''}`}>
          <Link to="/portal" className="portal-nav-link" onClick={() => setMenuOpen(false)}>
            <LayoutDashboard size={16} />
            <span>{t('layout.projects')}</span>
          </Link>
          <Link to="/portal/invoices" className="portal-nav-link" onClick={() => setMenuOpen(false)}>
            <Receipt size={16} />
            <span>{t('layout.invoices')}</span>
          </Link>
          <Link to="/portal/profile" className="portal-nav-link" onClick={() => setMenuOpen(false)} title={client?.email}>
            <UserRound size={16} />
            <span>{client?.first_name || t('layout.profile')}</span>
          </Link>
          {showInstall && (
            <button type="button" className="portal-nav-link portal-install-btn" onClick={handleInstall} aria-expanded={canInstall ? undefined : iosHintOpen}>
              <Download size={16} />
              <span>{t('layout.installApp')}</span>
            </button>
          )}
          <LanguageSwitch />
          <button type="button" className="portal-logout-btn" onClick={handleLogout}>
            <LogOut size={15} />
            <span>{t('layout.logout')}</span>
          </button>
        </nav>
      </header>

      {showInstall && !canInstall && iosHintOpen && (
        <div className="portal-install-hint" role="status">
          <span>{t('layout.installIos')}</span>
          <button type="button" onClick={() => setIosHintOpen(false)} aria-label={t('layout.close')}><X size={16} /></button>
        </div>
      )}

      <main className="portal-main">{children}</main>
      {client && <PortalAssistant key={'client:' + client.id} api={portalAssistantApi} accountId={client.id} portal="client" lang={lang} />}

      <footer className="portal-footer">
        <p>&copy; {new Date().getFullYear()} {t('layout.footer')}</p>
        <a href="tel:+18135237828">(813) 523-7828</a>
      </footer>
    </div>
  );
}
