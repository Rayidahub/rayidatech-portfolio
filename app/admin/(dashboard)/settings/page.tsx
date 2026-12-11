import { getSiteSettings } from '@/lib/data/site-settings';
import SiteSettingsForm from './SiteSettingsForm';
import ProjectTypeSettingsCard from '@/components/admin/ProjectTypeSettingsCard';

export const metadata = {
  title: 'Site & Theme Settings | Admin',
};

export const revalidate = 0;

export default async function AdminSiteSettingsPage() {
  const settings = await getSiteSettings();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <SiteSettingsForm initialSettings={settings} />
      <ProjectTypeSettingsCard />
    </div>
  );
}

