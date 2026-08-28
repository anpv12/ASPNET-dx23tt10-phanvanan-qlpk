import { Fragment } from "react";
import DOMPurify from "dompurify";

function isExternalUrl(href) {
  return /^https?:\/\//i.test(href || "");
}

function TextNode({ node }) {
  let content = node.text || "";
  if (node.bold) content = <strong>{content}</strong>;
  if (node.italic) content = <em>{content}</em>;
  if (node.underline) content = <u>{content}</u>;
  if (node.strikethrough) content = <s>{content}</s>;
  if (node.code) content = <code>{content}</code>;
  return content;
}

function RichNode({ node }) {
  if (node.type === "text") return <TextNode node={node} />;
  if (node.type === "linebreak") return <br />;

  const children = (node.children || []).map((entry, index) => (
    <RichNode key={`${entry.type}-${index}`} node={entry} />
  ));

  if (node.type === "link") {
    const external = isExternalUrl(node.url);
    return (
      <a href={node.url} rel={external ? "noreferrer" : undefined} target={external ? "_blank" : undefined}>
        {children}
      </a>
    );
  }
  if (node.type === "heading") {
    const level = Math.min(Math.max(node.level || 2, 2), 6);
    const Tag = `h${level}`;
    return <Tag>{children}</Tag>;
  }
  if (node.type === "list") return node.format === "ordered" ? <ol>{children}</ol> : <ul>{children}</ul>;
  if (node.type === "list-item") return <li>{children}</li>;
  if (node.type === "quote") return <blockquote>{children}</blockquote>;
  if (node.type === "code") return <pre>{children}</pre>;
  return <p>{children}</p>;
}

export function RichText({ value }) {
  if (typeof value === "string" && value.trim()) {
    const markup = DOMPurify.sanitize(value, {
      ALLOWED_ATTR: ["alt", "class", "height", "href", "rel", "src", "target", "title", "width"],
      ALLOWED_TAGS: [
        "a",
        "blockquote",
        "br",
        "code",
        "del",
        "em",
        "figure",
        "figcaption",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "hr",
        "img",
        "li",
        "ol",
        "p",
        "pre",
        "s",
        "strong",
        "table",
        "tbody",
        "td",
        "th",
        "thead",
        "tr",
        "u",
        "ul",
      ],
      ALLOW_UNKNOWN_PROTOCOLS: false,
    });
    return <div className="public-rich-text" dangerouslySetInnerHTML={{ __html: markup }} />;
  }
  if (!Array.isArray(value) || value.length === 0) return null;
  return value.map((node, index) => <RichNode key={`${node.type}-${index}`} node={node} />);
}

function MediaFigure({ className = "", image, caption }) {
  if (!image?.url) return null;
  return (
    <figure className={className}>
      <img alt={image.alternativeText || ""} src={image.url} />
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

function PublicAction({ href, label }) {
  if (!href || !label) return null;
  const external = isExternalUrl(href);
  return (
    <a
      className="public-action"
      href={href}
      rel={external ? "noreferrer" : undefined}
      target={external ? "_blank" : undefined}
    >
      {label}
    </a>
  );
}

function PageBlock({ block }) {
  if (block.__component === "blocks.hero") {
    return (
      <section className="public-block public-block--hero">
        <div>
          {block.eyebrow ? <p className="public-eyebrow">{block.eyebrow}</p> : null}
          <h1>{block.title}</h1>
          <RichText value={block.body} />
          <PublicAction href={block.button_href} label={block.button_label} />
        </div>
        <MediaFigure className="public-block__hero-image" image={block.image} />
      </section>
    );
  }
  if (block.__component === "blocks.rich-text") {
    return (
      <section className="public-block public-block--copy">
        <RichText value={block.body} />
      </section>
    );
  }
  if (block.__component === "blocks.image") {
    return (
      <section className="public-block public-block--image">
        <MediaFigure caption={block.caption} image={block.image} />
      </section>
    );
  }
  if (block.__component === "blocks.cards") {
    return (
      <section className="public-block public-block--cards">
        <h2>{block.title}</h2>
        <div className="public-card-grid">
          {(block.items || []).map((card, index) => {
            const content = (
              <>
                <MediaFigure image={card.image} />
                <h3>{card.title}</h3>
                <RichText value={card.body} />
              </>
            );
            return card.href ? (
              <a className="public-card" href={card.href} key={`${card.title}-${index}`}>
                {content}
              </a>
            ) : (
              <article className="public-card" key={`${card.title}-${index}`}>
                {content}
              </article>
            );
          })}
        </div>
      </section>
    );
  }
  if (block.__component === "blocks.call-to-action") {
    return (
      <section className="public-block public-block--cta">
        <h2>{block.title}</h2>
        <RichText value={block.body} />
        <PublicAction href={block.button_href} label={block.button_label} />
      </section>
    );
  }
  return null;
}

export function PageRenderer({ blocks = [] }) {
  return (
    <>
      {blocks.map((block, index) => (
        <Fragment key={`${block.__component}-${block.id || index}`}>
          <PageBlock block={block} />
        </Fragment>
      ))}
    </>
  );
}
