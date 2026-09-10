import { useAuth } from '../hooks/useAuth';
import { PageContainer } from '../components/common';
import { UserJobExplorer } from '../components/jobs';
import RecruiterJobManager from '../components/recruiter/jobpost/RecruiterJobManager';

export default function JobPostsPage() {
  const { user } = useAuth();
  const isHiringTeam = user?.role === 'recruiter' || user?.role === 'company_admin';

  return (
    <PageContainer>
      {isHiringTeam ? <RecruiterJobManager /> : <UserJobExplorer />}
    </PageContainer>
  );
}
