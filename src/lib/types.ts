export interface LinkItem {
  id: string;
  title: string;
  url: string;
}

export interface Profile {
  name: string;
  bio: string;
  links: LinkItem[];
}

export const LIMITS = {
  name: 50,
  bio: 180,
  title: 60,
  url: 500,
  links: 30,
} as const;

export const EXAMPLE_PROFILE: Profile = {
  name: "Alex Rivera",
  bio: "Product designer & weekend baker. Building lovely things on the web.",
  links: [
    { id: "ex-1", title: "Portfolio", url: "https://example.com/portfolio" },
    { id: "ex-2", title: "Latest project", url: "https://example.com/project" },
    { id: "ex-3", title: "Newsletter", url: "https://example.com/newsletter" },
  ],
};
