import { RefObject, useCallback, useEffect, useState } from 'react';

type Props = {
  itemCount: number;
  listRef: RefObject<HTMLElement>;
  /** linhas extras renderizadas acima e abaixo da área visível */
  overscanRows?: number;
};

type Range = { startIndex: number; endIndex: number; topSpacer: number; bottomSpacer: number };

const EMPTY_RANGE: Range = { startIndex: 0, endIndex: 0, topSpacer: 0, bottomSpacer: 0 };

const DEFAULT_OVERSCAN_ROWS = 3;

const getScrollContainer = () => document.querySelector<HTMLElement>('[data-scroll-container="true"]');

const readColumns = (styles: CSSStyleDeclaration) => {
  const template = styles.gridTemplateColumns;

  if (!template || template === 'none') {
    return 1;
  }

  return template.split(' ').filter(Boolean).length;
};

/**
 * Virtualização por linhas: só o que está perto da área visível vai para o DOM,
 * e dois espaçadores seguram a altura total para a barra de rolagem não mentir.
 *
 * Com 29 mil jogos, renderizar tudo significa 29 mil <img> na memória; aqui o
 * número de imagens vivas fica na casa das dezenas.
 */
export const useVirtualList = ({ itemCount, listRef, overscanRows = DEFAULT_OVERSCAN_ROWS }: Props) => {
  const [range, setRange] = useState<Range>(EMPTY_RANGE);

  const measure = useCallback(() => {
    const list = listRef.current;
    const container = getScrollContainer();

    if (!list || !container || itemCount === 0) {
      setRange((previous) => (previous === EMPTY_RANGE ? previous : EMPTY_RANGE));
      return;
    }

    const firstItem = list.querySelector<HTMLElement>('[data-virtual-item="true"]');

    if (!firstItem) {
      return;
    }

    const styles = window.getComputedStyle(list);
    const columns = readColumns(styles);
    const rowGap = parseFloat(styles.rowGap) || 0;
    const rowHeight = firstItem.offsetHeight + rowGap;

    if (rowHeight <= 0) {
      return;
    }

    const totalRows = Math.ceil(itemCount / columns);
    // distância entre o topo do conteúdo rolável e o começo da lista
    const listOffset =
      list.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;

    const scrolledRows = Math.floor(Math.max(container.scrollTop - listOffset, 0) / rowHeight);
    const visibleRows = Math.ceil(container.clientHeight / rowHeight) + 1;

    const firstRow = Math.max(scrolledRows - overscanRows, 0);
    const lastRow = Math.min(scrolledRows + visibleRows + overscanRows, totalRows);

    const next: Range = {
      startIndex: firstRow * columns,
      endIndex: Math.min(lastRow * columns, itemCount),
      topSpacer: firstRow * rowHeight,
      bottomSpacer: Math.max(totalRows - lastRow, 0) * rowHeight,
    };

    setRange((previous) =>
      previous.startIndex === next.startIndex &&
      previous.endIndex === next.endIndex &&
      previous.topSpacer === next.topSpacer &&
      previous.bottomSpacer === next.bottomSpacer
        ? previous
        : next,
    );
  }, [itemCount, listRef, overscanRows]);

  useEffect(() => {
    measure();

    const container = getScrollContainer();
    container?.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);

    const observer = new ResizeObserver(measure);
    if (listRef.current) {
      observer.observe(listRef.current);
    }

    return () => {
      container?.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      observer.disconnect();
    };
  }, [measure, listRef]);

  return range;
};
