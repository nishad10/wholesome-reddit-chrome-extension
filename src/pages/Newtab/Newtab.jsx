import React, { useEffect, useState } from 'react';
import {
  extractImagePosts,
  loadChecked,
  pickRandom,
  redditUrl,
} from '../../lib/subreddits';

const Newtab = () => {
  // status: loading | ready | empty | error
  const [status, setStatus] = useState('loading');
  const [post, setPost] = useState(null);
  const [imageLoaded, setImageLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const subreddit = pickRandom(await loadChecked());
        const response = await fetch(redditUrl(subreddit));
        if (!response.ok) {
          throw new Error(`Reddit answered ${response.status}`);
        }
        // The image is picked once here, not on every render.
        const picked = pickRandom(extractImagePosts(await response.json()));
        if (cancelled) return;
        if (picked) {
          setPost({ ...picked, subreddit });
          setStatus('ready');
        } else {
          setStatus('empty');
        }
      } catch (error) {
        console.error(error);
        if (!cancelled) setStatus('error');
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="newtab">
      {status === 'ready' && (
        <a href={post.permalink ?? post.url} title={post.title}>
          <img
            className={imageLoaded ? 'picture' : 'picture picture-hidden'}
            alt={post.title}
            src={post.url}
            onLoad={() => setImageLoaded(true)}
            onError={() => setStatus('error')}
          />
        </a>
      )}
      {status === 'ready' && imageLoaded && (
        <p className="caption">r/{post.subreddit}</p>
      )}
      {status === 'empty' && (
        <p className="message">
          No pictures in that batch. Open a new tab to try again.
        </p>
      )}
      {status === 'error' && (
        <p className="message">
          Could not load a picture from Reddit. Open a new tab to try again.
        </p>
      )}
    </main>
  );
};

export default Newtab;
