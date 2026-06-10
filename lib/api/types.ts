export type LinkDto = {
  id: string;
  profileId: string;
  platform: string;
  title: string;
  url: string;
  position: number;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ProfileDto = {
  id: string;
  userId: string;
  username: string;
  displayName: string | null;
  bio: string | null;
  skinId: string;
  accentColor: string | null;
  published: boolean;
  views: number;
  createdAt: string;
  updatedAt: string;
  links: LinkDto[];
};
