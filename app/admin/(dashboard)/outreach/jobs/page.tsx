import JobApplyWorkspace from '@/components/admin/outreach/JobApplyWorkspace';

export const revalidate = 0;

export default async function OutreachJobsPage({
  searchParams,
}: {
  searchParams: Promise<{ company?: string; title?: string; url?: string }>;
}) {
  const params = await searchParams;

  return (
    <JobApplyWorkspace
      initialCompany={params.company || ''}
      initialTitle={params.title || ''}
      initialUrl={params.url || ''}
    />
  );
}
