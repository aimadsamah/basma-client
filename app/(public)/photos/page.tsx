import ActivitiesGallery from "@/components/ActivitiesGallery";

export default function PhotosPage() {
  return (
    <main className="pt-24">
      <ActivitiesGallery limit={0} showEmptyMessage />
    </main>
  );
}
