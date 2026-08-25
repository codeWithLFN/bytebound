export type Topic = {
  id: string;
  label: string;
  emoji: string;
};

export type BookSummary = {
  md5: string;
  title: string;
  author: string;
  format: string;
  language: string;
  detailUrl?: string;
};

export type BookDetails = BookSummary & {
  publisher?: string | null;
  year?: string | null;
  filesize?: string | null;
  isbn?: string | null;
  description?: string | null;
  cover?: string | null;
};

export type DownloadLink = {
  label: string;
  url: string;
  speed: string;
  source?: string;
};

export type BookListResponse = {
  count: number;
  results: BookSummary[];
};

export type SearchResponse = BookListResponse & {
  query: string;
  page: number;
};

export type TopicsResponse = {
  count: number;
  topics: Topic[];
};

export type LinksResponse = {
  md5: string;
  count: number;
  links: DownloadLink[];
};