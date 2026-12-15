export type ResolveData = {
  id: string;
  type: "video" | "images";
  title: string;
  author: string;
  username: string;
  avatar: string;
  cover: string;
  duration: number;
  likes: number;
  comments: number;
  shares: number;
  createdAt: string;
  video: { noWatermark: string; watermark: string; hd: string };
  audio: string;
  images: string[];
  source: "tikwm" | "worker" | "oembed";
  hdRequested: boolean;
};

export type HistoryEntry = {
  id: string;
  url: string;
  title: string;
  author: string;
  username: string;
  avatar: string;
  cover: string;
  type: "video" | "images";
  pinned: boolean;
  savedAt: string;
};
