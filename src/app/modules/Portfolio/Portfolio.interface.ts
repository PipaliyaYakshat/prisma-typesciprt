export interface RequesterContext {
  id: string;
  role?: string;
}

export interface CreatePortfolioData {
  image: string;
  title: string;
  category: string;
}

export interface CreatePortfoliosData {
  images: string[];
  title: string;
  category: string;
}

export interface UpdatePortfolioData {
  image?: string;
  title?: string;
  category?: string;
}