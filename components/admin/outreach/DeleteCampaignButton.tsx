'use client';

import { useState } from 'react';
import { Trash2, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { deleteCampaignAction } from '@/app/actions/outreach-campaigns';

export default function DeleteCampaignButton({
  campaignId,
  campaignName,
}: {
  campaignId: string;
  campaignName: string;
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm(`Delete campaign "${campaignName}"?`)) return;
    setDeleting(true);
    const res = await deleteCampaignAction(campaignId);
    setDeleting(false);
    if (res.success) {
      router.refresh();
    } else {
      alert(res.error || 'Failed to delete campaign');
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      title="Delete campaign"
      className="inline-flex items-center gap-1 text-xs text-red-500 hover:text-red-400 transition-colors cursor-pointer disabled:opacity-50"
    >
      {deleting ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <Trash2 className="w-3.5 h-3.5" />
      )}
    </button>
  );
}
