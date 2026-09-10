import { useSearchParams } from 'react-router-dom';
import { PageContainer, PageHeader, SegmentTabs, type TabItem } from '../components/common';
import JobLensApplicationsList from '../components/tracker/JobLensApplicationsList';
import ExternalApplicationsList from '../components/tracker/ExternalApplicationsList';

type TrackerTab = 'joblens' | 'external';

const TRACKER_TABS: TabItem<TrackerTab>[] = [
  { id: 'joblens', label: 'Applied on JobLens', icon: '⚡' },
  { id: 'external', label: 'Applied on Other Portals', icon: '🌐' },
];

export default function JobTrackerPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = (searchParams.get('tab') === 'external' ? 'external' : 'joblens') as TrackerTab;

  const handleTabChange = (tab: TrackerTab) => {
    setSearchParams({ tab });
  };

  return (
    <PageContainer>
      <PageHeader
        title="Job Applications"
        subtitle="Track and manage applications submitted directly on JobLens or from other portals."
        rightAction={
          <SegmentTabs<TrackerTab>
            tabs={TRACKER_TABS}
            activeTab={currentTab}
            onChange={handleTabChange}
          />
        }
      />

      {currentTab === 'joblens' ? (
        <JobLensApplicationsList />
      ) : (
        <ExternalApplicationsList />
      )}
    </PageContainer>
  );
}
