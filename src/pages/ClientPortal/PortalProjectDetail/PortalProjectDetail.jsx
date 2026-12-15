import { useCallback, useEffect, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import * as portalApi from '../../../services/portalApi';
import { usePortalI18n } from '../../../i18n/portalI18n';
import SEO from '../../../components/SEO/SEO';
import OverviewTab from './tabs/OverviewTab';
import ScheduleTab from './tabs/ScheduleTab';
import GalleryTab from './tabs/GalleryTab';
import FilesTab from './tabs/FilesTab';
import ContractTab from './tabs/ContractTab';
import WalkthroughTab from './tabs/WalkthroughTab';
import ChatTab from './tabs/ChatTab';
import InvoicesTab from './tabs/InvoicesTab';
import MaterialSelectionsTab from './tabs/MaterialSelectionsTab';
import WarrantyTab from './tabs/WarrantyTab';
import './PortalProjectDetail.css';

const TABS = ['overview', 'schedule', 'gallery', 'files', 'invoices', 'contract', 'materials', 'walkthrough', 'warranty', 'chat'];

export default function PortalProjectDetail() {
  // Keying by :id forces a full remount (fresh project/error/tab state) when
  // the client navigates from one project to another, instead of manually
  // resetting state inside an effect.
  const { id } = useParams();
  return <PortalProjectDetailView key={id} projectId={id} />;
}

function PortalProjectDetailView({ projectId }) {
  const { t } = usePortalI18n();
  const [searchParams, setSearchParams] = useSearchParams();
  const [project, setProject] = useState(null);
  const [error, setError] = useState('');
  const requested = searchParams.get('tab');
  const tab = TABS.includes(requested) ? requested : 'overview';

  // The tab lives in the URL (?tab=…) so links from e-mails and the
  // "waiting on you" list open the right section, and Back works.
  const setTab = (key) => setSearchParams(key === 'overview' ? {} : { tab: key }, { replace: true });

  const reload = useCallback(() => {
    return portalApi.fetchProject(projectId)
      .then((data) => setProject(data.project))
      .catch((err) => setError(err.message));
  }, [projectId]);

  useEffect(() => {
    reload();
  }, [reload]);

  if (error) {
    return (
      <div className="portal-project-error">
        <AlertCircle size={18} /> {error}
        <Link to="/portal">{t('project.backToList')}</Link>
      </div>
    );
  }

  if (!project) {
    return <div className="portal-dashboard-loading">{t('project.loading')}</div>;
  }

  return (
    <div className="portal-project-detail">
      <SEO title={project.name} description={`Client portal for ${project.name}`} noindex />

      <Link to="/portal" className="portal-back-link"><ArrowLeft size={14} /> {t('project.back')}</Link>
      <h1>{project.name}</h1>
      {project.project_number && <p className="portal-project-detail-number">#{project.project_number}</p>}

      <div className="portal-tabs" role="tablist">
        {TABS.map((key) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            className={`portal-tab-btn ${tab === key ? 'is-active' : ''}`}
            onClick={() => setTab(key)}
          >
            {t(`tab.${key}`)}
          </button>
        ))}
      </div>

      <div className="portal-tab-panel">
        {tab === 'overview' && <OverviewTab project={project} />}
        {tab === 'schedule' && <ScheduleTab project={project} />}
        {tab === 'gallery' && <GalleryTab project={project} />}
        {tab === 'files' && <FilesTab project={project} onChanged={reload} />}
        {tab === 'invoices' && <InvoicesTab project={project} />}
        {tab === 'contract' && <ContractTab project={project} />}
        {tab === 'walkthrough' && <WalkthroughTab project={project} />}
        {tab === 'materials' && <MaterialSelectionsTab project={project} />}
        {tab === 'warranty' && <WarrantyTab project={project} />}
        {tab === 'chat' && <ChatTab project={project} />}
      </div>
    </div>
  );
}
