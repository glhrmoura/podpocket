export interface PodcastCatalogItem {
  id: string;
  name: string;
  author: string;
  description: string;
  imageUrl: string;
}

export const PODCASTS: PodcastCatalogItem[] = [
  {
    id: 'nerdcast',
    name: 'NerdCast',
    author: 'Jovem Nerd',
    description:
      'A vida, o universo e tudo mais viram piada no Jovem Nerd! Há 20 anos, Alottoni e Azaghal comentam, com muito humor ácido e uma dose saudável de zoeira, os principais assuntos da cultura pop.',
    imageUrl:
      'https://megaphone.imgix.net/podcasts/4adb4810-6e35-11f0-aab6-435e1b2473fa/image/749d9ceec478a5d865f55bbfaa021532.jpg?w=1400&q=90',
  },
  {
    id: 'rapaduracast',
    name: 'RapaduraCast',
    author: 'Cinema com Rapadura',
    description:
      'Há 20 anos no ar, somos o podcast sobre cultura pop pioneiro do Brasil. Um bate papo semanal sobre filmes, séries e streaming! Assistir é apenas o começo!',
    imageUrl:
      'https://d3t3ozftmdmh3i.cloudfront.net/staging/podcast_uploaded_nologo/40231386/40231386-1732316518687-5bf687ab2930a.jpg',
  },
  {
    id: 'scicast',
    name: 'Scicast',
    author: 'Portal Deviante',
    description:
      'O podcast sobre ciência mais divertido da internet brasileira traz semanalmente informação, cultura e diversão envolvendo o público e tornando o aprendizado leve, simples e descomplicado.',
    imageUrl:
      'https://www.omnycontent.com/d/playlist/f7f86f6a-2fbd-4ac7-ab53-b01900e5d187/29a40f8a-f647-4a82-b434-b03f00cd7866/638fd98e-8c28-49db-9cab-b03f00cd788c/image.jpg?t=1696030987&size=Large',
  },
];

export function getPodcastById(id: string): PodcastCatalogItem | undefined {
  return PODCASTS.find((podcast) => podcast.id === id);
}

export function getPodcastIds(): string[] {
  return PODCASTS.map((podcast) => podcast.id);
}
