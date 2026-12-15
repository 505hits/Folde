"use client";

import { useEffect, useState } from 'react';
import BordeauxTemplate from '@/components/templates/BordeauxTemplate';

export default function InvitationPreview() {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (window.parent === window) return;
    const receive = event => {
      if (event.origin !== window.location.origin || event.source !== window.parent || event.data?.type !== 'folde:invitation-preview') return;
      const preview = event.data.data;
      if (!preview || typeof preview !== 'object' || Array.isArray(preview)) return;
      // Same renderer as the published invitation, without guest writes or polls.
      setData({ ...preview, slug: undefined, previewMode: true });
    };
    window.addEventListener('message', receive);
    window.parent.postMessage({ type: 'folde:invitation-preview-ready' }, window.location.origin);
    return () => window.removeEventListener('message', receive);
  }, []);

  if (!data) return <div role="status" style={{ minHeight: '100svh', display: 'grid', placeItems: 'center', background: '#f5f0e8' }}>FOLDÈ</div>;
  const key = `${data.themeId}-${data.videos?.envelope}-${data.videos?.hero}`;
  return <BordeauxTemplate key={key} embedded data={data} editMode={false} autoPlaySimulation={false} heroHeight="100svh" />;
}
