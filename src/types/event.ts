export interface CommunityEvent {
  id: string;
  lumaApiId?: string;
  slug: string | null;
  name: string;
  description: string;
  coverUrl: string;
  startAt: string;
  endAt: string;
  timezone: string;
  location: EventLocation | null;
  meetingUrl: string | null;
  externalUrl: string;
  hosts: EventHost[];
  tags: string[];
  guestCount: number | null;
  ticketInfo: EventTicketInfo | null;
}

export interface EventLocation {
  name: string;
  address: string;
  geo?: { lat: number; lon: number } | null;
}

export interface EventHost {
  name: string;
  avatarUrl: string | null;
}

export interface EventPrice {
  cents: number;
  currency: string;
  isFlexible: boolean;
}

export interface EventTicketInfo {
  price: EventPrice | null;
  maxPrice: EventPrice | null;
  isFree: boolean;
  isSoldOut: boolean;
  spotsRemaining: number | null;
  isNearCapacity: boolean;
  requireApproval: boolean;
}
