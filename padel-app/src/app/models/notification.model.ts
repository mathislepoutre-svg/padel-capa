export interface Notification {
  id: string;
  userId: string;
  type: 'party_filled' | 'match_reminder' | 'rating_required' | 'level_updated';
  title: string;
  body: string;
  data?: string;
  read: boolean;
  createdAt: string;
}
