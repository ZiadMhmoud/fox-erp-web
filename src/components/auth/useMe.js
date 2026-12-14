'use client';

import { useEffect, useState } from 'react';

// المستخدم الحالي (name, role) أو null للزائر. بيتجاب مرة عند تحميل الصفحة، ومن غير كاش.
export default function useMe() {
  const [me, setMe] = useState(null);
  useEffect(() => {
    let live = true;
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => live && setMe(d.user))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);
  return me;
}
