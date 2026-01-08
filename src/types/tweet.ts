export type MediaType = 'none' | 'image' | 'video';

export interface TweetJob {
  id: string;
  caption: string;
  mediaType: MediaType;
  mediaPath?: string;
  status: 'pending' | 'success' | 'failed';
  createdAt: number;
  resultUrl?: string;
}
