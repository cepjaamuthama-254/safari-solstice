// Seed data for gallery and hero images
// These will be imported from the local assets into Supabase

export interface SeedImage {
  name: string;
  alt_text: string;
  localPath: string;
}

export const gallerySeedImages: SeedImage[] = [
  {
    name: 'Safari Bus',
    alt_text: 'Safari tour bus in the African savanna',
    localPath: '/src/assets/gallery/bus.jpg',
  },
  {
    name: 'Mountain Climbing',
    alt_text: 'Adventure climbing experience in Kenya',
    localPath: '/src/assets/gallery/climbing.jpg',
  },
  {
    name: 'Team Building 1',
    alt_text: 'Corporate team building safari adventure',
    localPath: '/src/assets/gallery/team-1.jpg',
  },
  {
    name: 'Team Building 2',
    alt_text: 'Group photo during team building safari',
    localPath: '/src/assets/gallery/team-2.jpg',
  },
  {
    name: 'Team Building 3',
    alt_text: 'Team enjoying outdoor activities',
    localPath: '/src/assets/gallery/team-3.jpg',
  },
  {
    name: 'Team Building 4',
    alt_text: 'Memorable team building moments',
    localPath: '/src/assets/gallery/team-4.jpg',
  },
  {
    name: 'Team Building Event',
    alt_text: 'Corporate team building event in nature',
    localPath: '/src/assets/gallery/team-building.jpg',
  },
  {
    name: 'Safari Vehicle',
    alt_text: 'Safari 4x4 vehicle for game drives',
    localPath: '/src/assets/gallery/vehicle.jpg',
  },
  {
    name: 'Zipline Adventure',
    alt_text: 'Thrilling zipline experience',
    localPath: '/src/assets/gallery/zipline.jpg',
  },
];

export const heroSeedImages: SeedImage[] = [
  {
    name: 'Safari Hero',
    alt_text: 'African safari with elephants at sunset',
    localPath: '/src/assets/hero-safari.jpg',
  },
  {
    name: 'Beach Hero',
    alt_text: 'Beautiful Kenyan beach coastline',
    localPath: '/src/assets/hero-beach.jpg',
  },
  {
    name: 'About Hero',
    alt_text: 'Scenic view of Kenyan landscapes',
    localPath: '/src/assets/about-hero.jpeg',
  },
  {
    name: 'Masai Mara',
    alt_text: 'Masai Mara National Reserve wildlife',
    localPath: '/src/assets/masai-mara.jpg',
  },
  {
    name: 'Diani Beach',
    alt_text: 'Pristine white sand beach at Diani',
    localPath: '/src/assets/diani-beach.jpg',
  },
  {
    name: 'Amboseli Safari',
    alt_text: 'Elephants with Mount Kilimanjaro backdrop',
    localPath: '/src/assets/amboseli-safari.jpg',
  },
];
