import { magicCardsData } from './magicCardsData';

// This function preloads all particle images to prevent lag during gameplay.
// It creates a mapping of card IDs to their image paths.
export const preloadParticleImages = () => {
  const imageMap: { [key: string]: string } = {};
  
  Object.keys(magicCardsData).forEach(categoryKey => {
    // Map data keys to folder names (e.g., 'caracteristicas' -> 'caracteristica')
    let folderName = categoryKey;
    if (categoryKey === 'funcoes') {
      folderName = 'funcoe';
    } else if (categoryKey.endsWith('s')) {
      folderName = categoryKey.slice(0, -1);
    }
    
    const cards = magicCardsData[categoryKey as keyof typeof magicCardsData];
    cards.forEach(card => {
      // Vite handles turning this into a direct path in the build.
      // In development, it points to the correct asset in the public directory.
      imageMap[card.id] = `/img/particulas/${folderName}/${card.id}.png`;
    });
  });

  return imageMap;
}; 