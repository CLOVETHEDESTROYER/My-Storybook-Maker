
export enum AppStep {
  WELCOME,
  GENERATING_OPTIONS,
  SHOWING_OPTIONS,
  GENERATING_STORY,
  ILLUSTRATION_WIZARD,
  SELECTING_STYLE,
  GENERATING_IMAGES,
  VIEWING_STORYBOOK,
}

export interface ChildInfo {
  name: string;
  age: string;
  interests: string;
}

export interface StoryOption {
  title: string;
  summary: string;
}

export interface StoryPage {
  page: number;
  text: string;
  imageUrl?: string;
}