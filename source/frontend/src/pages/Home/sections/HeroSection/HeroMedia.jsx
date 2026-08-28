import { Icon } from "../../../../shared/components/IconSprite.jsx";
import { useSiteContent } from "../../../../shared/content/SiteContentContext.js";

function toDateTime(date) {
  return date.split("/").reverse().join("-");
}

export default function HeroMedia() {
  const { articles } = useSiteContent();
  const activeArticle = articles[0];

  return (
    <section className="hero-media" id="bai-viet" aria-label="Bài viết nổi bật">
      <div className="hero-articles-shell">
        <article className="hero-article">
          <div className="hero-article-media">
            <img src={activeArticle.image} alt={activeArticle.title} />
          </div>
          <div className="hero-article-content">
            <div className="hero-article-meta">
              <span className="hero-article-category">{activeArticle.category}</span>
              <time dateTime={toDateTime(activeArticle.date)}>{activeArticle.date}</time>
            </div>
            <h3>{activeArticle.title}</h3>
            <div className="hero-article-divider" aria-hidden="true" />
            <p>{activeArticle.excerpt}</p>
            <a className="hero-article-more" href={`/bai-viet/${activeArticle.slug}`}>
              Xem thêm <Icon name="i-arrow" />
            </a>
          </div>
        </article>
      </div>
    </section>
  );
}
