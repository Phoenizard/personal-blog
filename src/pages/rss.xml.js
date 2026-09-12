import rss from '@astrojs/rss';
import { getVisiblePosts } from '../lib/content';
import { SITE, publishedTime } from '../lib/site';

export async function GET(context) {
  const posts = await getVisiblePosts();
  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: new Date(publishedTime(post.data.publishedAt)),
      link: post.data.legacyPath,
    })),
  });
}
