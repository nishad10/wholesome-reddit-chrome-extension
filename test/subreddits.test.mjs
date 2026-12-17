import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SUBREDDITS,
  sanitizeChecked,
  toggleChecked,
  pickRandom,
  redditUrl,
  extractImagePosts,
} from '../src/lib/subreddits.js';

test('sanitizeChecked falls back to defaults', () => {
  assert.deepEqual(sanitizeChecked(undefined), DEFAULT_SUBREDDITS);
  assert.deepEqual(sanitizeChecked([]), DEFAULT_SUBREDDITS);
  assert.deepEqual(sanitizeChecked(['nope']), DEFAULT_SUBREDDITS);
});

test('sanitizeChecked keeps known names in default order, no duplicates', () => {
  assert.deepEqual(sanitizeChecked(['aww', 'nope', 'Eyebleach', 'aww']), [
    'Eyebleach',
    'aww',
  ]);
});

test('toggleChecked adds and removes without touching the rest', () => {
  assert.deepEqual(toggleChecked(['aww'], 'Eyebleach', true), [
    'Eyebleach',
    'aww',
  ]);
  assert.deepEqual(toggleChecked(['Eyebleach', 'aww'], 'aww', false), [
    'Eyebleach',
  ]);
  assert.deepEqual(toggleChecked(['aww'], 'aww', false), []);
});

test('pickRandom can return every item, including the last', () => {
  const list = ['a', 'b', 'c'];
  assert.equal(pickRandom(list, () => 0), 'a');
  assert.equal(pickRandom(list, () => 0.5), 'b');
  assert.equal(pickRandom(list, () => 0.999999), 'c');
  assert.equal(pickRandom(['only'], () => 0.7), 'only');
  assert.equal(pickRandom([]), undefined);
});

test('redditUrl uses limit, not count', () => {
  assert.equal(
    redditUrl('aww'),
    'https://www.reddit.com/r/aww/.json?limit=25&raw_json=1'
  );
});

test('extractImagePosts keeps direct, safe image links only', () => {
  const listing = {
    data: {
      children: [
        { data: { url: 'https://i.redd.it/a.jpg', title: 'A', permalink: '/r/aww/comments/1/a/' } },
        { data: { url: 'https://i.redd.it/b.PNG?width=640', title: 'B' } },
        { data: { url: 'https://v.redd.it/xyz', title: 'video' } },
        { data: { url: 'https://www.reddit.com/gallery/abc', title: 'gallery' } },
        { data: { url: 'https://i.redd.it/c.jpg', title: 'nsfw', over_18: true } },
        { data: { title: 'no url' } },
        {},
      ],
    },
  };
  assert.deepEqual(extractImagePosts(listing), [
    {
      url: 'https://i.redd.it/a.jpg',
      title: 'A',
      permalink: 'https://www.reddit.com/r/aww/comments/1/a/',
    },
    { url: 'https://i.redd.it/b.PNG?width=640', title: 'B', permalink: undefined },
  ]);
  assert.deepEqual(extractImagePosts({}), []);
  assert.deepEqual(extractImagePosts(null), []);
});
