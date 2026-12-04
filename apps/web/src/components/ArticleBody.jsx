import React from 'react';
import { textBlocks } from '@/lib/content';
export default function ArticleBody({
  text
}) {
  return <div className="article-body">{textBlocks(text).map((block, i) => block.type === 'list' ? <ul key={i}>{block.items.map((item, j) => <li key={j}>{item}</li>)}</ul> : block.type === 'heading' ? <h2 key={i}>{block.text}</h2> : <p key={i}>{block.text}</p>)}</div>;
}
