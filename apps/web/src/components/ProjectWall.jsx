import React, { useLayoutEffect, useRef } from 'react';
import ProjectCard from '@/components/ProjectCard';
import { placeCards, ROW_UNIT } from '@/lib/masonry';
// Cards that take the shape of their pictures, packed into the columns the stylesheet asks for.
export default function ProjectWall({
  projects,
  category
}) {
  const wall = useRef(null);
  const ids = projects.map(p => p.id).join();
  useLayoutEffect(() => {
    const grid = wall.current;
    const cards = [...grid.children];
    const arrange = () => {
      const style = getComputedStyle(grid);
      const columns = style.gridTemplateColumns.split(' ').length;
      const places = columns > 1 ? placeCards(cards.map(card => card.offsetHeight), columns, parseFloat(style.columnGap) || 0) : [];
      grid.style.gridAutoRows = places.length ? `${ROW_UNIT}px` : '';
      grid.style.rowGap = places.length ? '0px' : '';
      cards.forEach((card, i) => {
        card.style.gridArea = places[i] ? `${places[i].row} / ${places[i].column} / span ${places[i].span} / span 1` : '';
      });
    };
    arrange();
    const watcher = new ResizeObserver(arrange);
    [grid, ...cards].forEach(element => watcher.observe(element));
    return () => watcher.disconnect();
  }, [ids, category]);
  return <div className="project-wall" ref={wall}>{projects.map((p, i) => <ProjectCard key={p.id} project={p} category={category} natural eager={i < 3} />)}</div>;
}
