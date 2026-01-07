export interface GrowthFormState {
  // Step 1: Basic
  date: Date;
  weatherId: string;
  minTemp: string; // Input as string, convert to int before submit
  maxTemp: string;
  plotName: string;
  recorderId: string;
  farmingType: string;
  summary: string;
  coverImage?: File | string; // File for new upload, string for existing URL

  // Step 2: Details
  images: (File | string)[]; // Carousel images: File for new uploads or string URLs
  sunshine: string;
  precipitation: string;
  avgTemp: string;
  humidity: string;
  content: string;
  phenology: string;
  farmingDetails: string;
}

export interface OptionItem {
  id: string;
  name: string;
  icon?: string; // For Weather icon or Personnel avatar URL
}

