export interface Trip {
  id: string;
  destination: string;
  country: string;
  image: string;
  startDate: string;
  endDate: string;
  status: 'upcoming' | 'ongoing' | 'completed';
  budget: number;
  travelers: number;
}

export interface TripDetails {
  name: string;
  dates: string;
  destination: string;
  createdDate: string;
}

export interface SharedTrip {
  id: string;
  name: string;
  date: string;
  image?: string;
}

export interface Review {
  id: string;
  destination: string;
  image: string;
  rating: number;
  text: string;
  date: string;
  likes: number;
}
