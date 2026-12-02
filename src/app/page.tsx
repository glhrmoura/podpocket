import { listPodcasts } from '@/server/services/catalog';
import { listHomeSections } from '@/server/services/home';
import { getFeaturedPodcasts, INITIAL_SECTION_COUNT } from '@/utils/home';

import { Content } from '@/app/content';

export const revalidate = 3600;

export default function Home() {
  const sections = listHomeSections();

  return (
    <Content
      featuredPodcasts={getFeaturedPodcasts(listPodcasts())}
      initialSections={sections.slice(0, INITIAL_SECTION_COUNT)}
      hasMoreSections={sections.length > INITIAL_SECTION_COUNT}
    />
  );
}
