import { Skel } from './Skel';

export default function ProfileSkeleton() {
  return (
    <div aria-busy="true" aria-label="جاري التحميل" className="space-y-6">
      <Skel className="h-32" />
      <div className="grid gap-4 md:grid-cols-2">
        <Skel className="h-44" />
        <Skel className="h-44" />
      </div>
      <Skel className="h-56" />
    </div>
  );
}
