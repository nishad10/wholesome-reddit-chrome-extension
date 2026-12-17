// Shared by the new tab page and the popup.
// The two pages are separate documents, so the only thing they share is
// what is saved in chrome.storage.sync under STORAGE_KEY.

export const DEFAULT_SUBREDDITS = [
  'wholesomememes',
  'Eyebleach',
  'aww',
  'rarepuppers',
  'tuckedinkitties',
];

export const STORAGE_KEY = 'checkedSubreddits';

const IMAGE_URL = /\.(jpe?g|png|webp|gif|bmp)$/i;

// Keeps only known subreddits, in the default order, without duplicates.
// Falls back to the full list when nothing valid is left, so the new tab
// always has something to show.
export const sanitizeChecked = (value) => {
  if (!Array.isArray(value)) return [...DEFAULT_SUBREDDITS];
  const kept = DEFAULT_SUBREDDITS.filter((name) => value.includes(name));
  return kept.length > 0 ? kept : [...DEFAULT_SUBREDDITS];
};

// Adds or removes one subreddit from the checked list.
// Unlike sanitizeChecked this may return an empty list.
export const toggleChecked = (checked, name, isChecked) => {
  const next = new Set(checked);
  if (isChecked) next.add(name);
  else next.delete(name);
  return DEFAULT_SUBREDDITS.filter((item) => next.has(item));
};

// Uniform pick over the whole list, including the last item.
export const pickRandom = (list, random = Math.random) => {
  if (!Array.isArray(list) || list.length === 0) return undefined;
  return list[Math.floor(random() * list.length)];
};

export const redditUrl = (subreddit, limit = 25) =>
  `https://www.reddit.com/r/${encodeURIComponent(
    subreddit
  )}/.json?limit=${limit}&raw_json=1`;

// Pulls the posts that link straight to an image out of a Reddit listing.
export const extractImagePosts = (listing) => {
  const children = listing?.data?.children;
  if (!Array.isArray(children)) return [];
  return children
    .map((child) => child?.data)
    .filter(
      (post) =>
        post &&
        typeof post.url === 'string' &&
        !post.over_18 &&
        IMAGE_URL.test(post.url.split('?')[0])
    )
    .map((post) => ({
      url: post.url,
      title: post.title ?? '',
      permalink: post.permalink
        ? `https://www.reddit.com${post.permalink}`
        : undefined,
    }));
};

const storageArea = () =>
  typeof chrome !== 'undefined' && chrome.storage ? chrome.storage.sync : null;

export const loadChecked = async () => {
  const area = storageArea();
  if (!area) return [...DEFAULT_SUBREDDITS];
  const stored = await area.get(STORAGE_KEY);
  return sanitizeChecked(stored[STORAGE_KEY]);
};

export const saveChecked = async (checked) => {
  const area = storageArea();
  if (!area) return;
  await area.set({ [STORAGE_KEY]: checked });
};
