import { useEffect } from 'react';

/**
 * useSEO — updates document title and meta tags per page.
 *
 * @param {string} title    Page title, e.g. "Fight Club — VYORA"
 * @param {string} [description]  Meta description
 * @param {Object} [extra] Optional: { image: url }
 */
export default function useSEO(title, description, extra = {}) {
  useEffect(() => {
    if (title) document.title = title;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }

    if (extra.image) {
      let og = document.querySelector('meta[property="og:image"]');
      if (!og) {
        og = document.createElement('meta');
        og.setAttribute('property', 'og:image');
        document.head.appendChild(og);
      }
      og.setAttribute('content', extra.image);
    }

    // Open Graph title
    if (title) {
      let ogTitle = document.querySelector('meta[property="og:title"]');
      if (!ogTitle) {
        ogTitle = document.createElement('meta');
        ogTitle.setAttribute('property', 'og:title');
        document.head.appendChild(ogTitle);
      }
      ogTitle.setAttribute('content', title);
    }
  }, [title, description, extra.image]);
}
