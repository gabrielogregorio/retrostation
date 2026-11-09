export type NavDirection = 'up' | 'down' | 'left' | 'right';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

const isVisible = (element: HTMLElement) => {
  if (element.getClientRects().length === 0) {
    return false;
  }

  const style = window.getComputedStyle(element);
  if (style.visibility === 'hidden' || style.display === 'none' || Number(style.opacity) === 0) {
    return false;
  }

  const rect = element.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0;
};

const findOpenDialogs = () => Array.from(document.querySelectorAll<HTMLElement>('[role="dialog"]')).filter(isVisible);

export const isDialogOpen = () => findOpenDialogs().length > 0;

/**
 * Controle e teclado ficam presos à grade de jogos (`data-nav-root`): abas trocam
 * com LB/RB e o resto mora no Menu. Um dialog aberto vira a prisão, para o foco
 * não escapar para a interface atrás dele.
 */
export const getNavigationRoot = (): Document | HTMLElement => {
  const dialogs = findOpenDialogs();

  if (dialogs.length) {
    return dialogs[dialogs.length - 1];
  }

  return document.querySelector<HTMLElement>('[data-nav-root]') ?? document;
};

export const getFocusables = (root: Document | HTMLElement = getNavigationRoot()): HTMLElement[] =>
  Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => isVisible(element) && element.getAttribute('aria-hidden') !== 'true',
  );

type Rect = { top: number; left: number; right: number; bottom: number; centerX: number; centerY: number };

const toRect = (element: HTMLElement): Rect => {
  const { top, left, right, bottom } = element.getBoundingClientRect();
  return { top, left, right, bottom, centerX: (left + right) / 2, centerY: (top + bottom) / 2 };
};

const MISALIGNMENT_WEIGHT = 2.2;
const CENTER_TIEBREAK_WEIGHT = 0.15;
const MIN_ADVANCE_IN_PX = 6;

/**
 * Navegação espacial: escolhe o elemento mais próximo na direção pedida,
 * dando preferência para quem está alinhado com o item atual (igual console).
 */
export const findCandidateInDirection = (
  origin: HTMLElement,
  direction: NavDirection,
  candidates: HTMLElement[],
): HTMLElement | null => {
  const from = toRect(origin);
  const isVertical = direction === 'up' || direction === 'down';

  let best: HTMLElement | null = null;
  let bestScore = Number.POSITIVE_INFINITY;

  candidates.forEach((candidate) => {
    if (candidate === origin) {
      return;
    }

    const to = toRect(candidate);

    const advance = (() => {
      switch (direction) {
        case 'up':
          return from.top - to.bottom;
        case 'down':
          return to.top - from.bottom;
        case 'left':
          return from.left - to.right;
        default:
          return to.left - from.right;
      }
    })();

    if (advance < -MIN_ADVANCE_IN_PX) {
      return;
    }

    // Desalinhamento medido pela distância entre as BORDAS projetadas, não
    // entre os centros: um elemento largo (a barra de busca) sobrepõe o item
    // atual e conta como alinhado. Medindo por centro, a busca perdia para os
    // botões estreitos acima dela e nunca era alcançada.
    const [fromStart, fromEnd, toStart, toEnd] = isVertical
      ? [from.left, from.right, to.left, to.right]
      : [from.top, from.bottom, to.top, to.bottom];

    const misalignment = Math.max(0, Math.max(fromStart, toStart) - Math.min(fromEnd, toEnd));

    const centerDistance = isVertical ? Math.abs(to.centerX - from.centerX) : Math.abs(to.centerY - from.centerY);

    // o centro só desempata entre candidatos igualmente sobrepostos
    const score = Math.max(advance, 0) + misalignment * MISALIGNMENT_WEIGHT + centerDistance * CENTER_TIEBREAK_WEIGHT;

    if (score < bestScore) {
      bestScore = score;
      best = candidate;
    }
  });

  return best;
};

// 70ms davam ~4 frames a 60Hz e a curva cúbica concentrava quase todo o
// movimento nos dois primeiros: o olho lia como teleporte. 140ms ainda é
// bem rápido, mas dá frames suficientes para ler como movimento.
const SCROLL_DURATION_IN_MS = 140;
const SCROLL_EDGE_MARGIN_IN_PX = 28;
/** respiro entre o topo do container e a linha selecionada */
const SCROLL_TOP_ALIGN_MARGIN_IN_PX = 16;

let scrollFrame = 0;

const findScrollableAncestor = (element: HTMLElement): HTMLElement | null => {
  let current: HTMLElement | null = element.parentElement;

  while (current && current !== document.body) {
    const { overflowY, overflowX } = window.getComputedStyle(current);
    const scrollsVertically = /auto|scroll/.test(overflowY) && current.scrollHeight > current.clientHeight;
    const scrollsHorizontally = /auto|scroll/.test(overflowX) && current.scrollWidth > current.clientWidth;

    if (scrollsVertically || scrollsHorizontally) {
      return current;
    }

    current = current.parentElement;
  }

  return null;
};

/** Distância que falta para o item entrar na área visível do container. */
const distanceToReveal = (
  elementStart: number,
  elementEnd: number,
  viewStart: number,
  viewEnd: number,
  margin: number,
) => {
  if (elementStart < viewStart + margin) {
    return elementStart - viewStart - margin;
  }

  if (elementEnd > viewEnd - margin) {
    return elementEnd - viewEnd + margin;
  }

  return 0;
};

// quadrática: desacelera no fim sem "queimar" o trajeto no primeiro frame
const easeOut = (progress: number) => 1 - (1 - progress) ** 2;

/**
 * Rolagem curta e cancelável: cada movimento do foco substitui o anterior,
 * então segurar o direcional não acumula animações (era o efeito "atropelado").
 */
const scrollIntoViewFast = (element: HTMLElement, alignTop: boolean) => {
  const container = findScrollableAncestor(element);

  if (!container) {
    return;
  }

  const containerRect = container.getBoundingClientRect();
  const elementRect = element.getBoundingClientRect();

  // Ao andar para cima/baixo a linha selecionada sobe para o topo do container
  // (no fim da lista o navegador trava no máximo, e aí o seletor anda dentro do
  // que sobrou). Andando de lado basta revelar, senão a lista pularia à toa.
  // andando de lado, sem margem no eixo vertical: senão um item que já está
  // quase colado no topo faria a lista dar um pulinho para trás
  const deltaTop = alignTop
    ? elementRect.top - containerRect.top - SCROLL_TOP_ALIGN_MARGIN_IN_PX
    : distanceToReveal(elementRect.top, elementRect.bottom, containerRect.top, containerRect.bottom, 0);
  const deltaLeft = distanceToReveal(
    elementRect.left,
    elementRect.right,
    containerRect.left,
    containerRect.right,
    SCROLL_EDGE_MARGIN_IN_PX,
  );

  cancelAnimationFrame(scrollFrame);

  if (!deltaTop && !deltaLeft) {
    return;
  }

  const startTop = container.scrollTop;
  const startLeft = container.scrollLeft;
  const startedAt = performance.now();

  const step = (now: number) => {
    const progress = Math.min((now - startedAt) / SCROLL_DURATION_IN_MS, 1);
    const eased = easeOut(progress);

    container.scrollTop = startTop + deltaTop * eased;
    container.scrollLeft = startLeft + deltaLeft * eased;

    if (progress < 1) {
      scrollFrame = requestAnimationFrame(step);
    }
  };

  scrollFrame = requestAnimationFrame(step);
};

export const focusElement = (element: HTMLElement | null, direction?: NavDirection) => {
  if (!element) {
    return false;
  }

  const isVerticalMove = direction === 'up' || direction === 'down';

  element.focus({ preventScroll: true });
  scrollIntoViewFast(element, isVerticalMove);
  return true;
};

/** primeiro candidato que já está dentro da área visível do container rolável */
const findFirstVisibleCandidate = (candidates: HTMLElement[]) => {
  const container = candidates[0] ? findScrollableAncestor(candidates[0]) : null;

  if (!container) {
    return candidates[0] ?? null;
  }

  const containerRect = container.getBoundingClientRect();

  return (
    candidates.find((candidate) => {
      const rect = candidate.getBoundingClientRect();
      return rect.bottom > containerRect.top && rect.top < containerRect.bottom;
    }) ?? null
  );
};

export const moveFocus = (direction: NavDirection): boolean => {
  const root = getNavigationRoot();
  const candidates = getFocusables(root);

  if (!candidates.length) {
    return false;
  }

  const active = document.activeElement as HTMLElement | null;
  const origin = active && candidates.includes(active) ? active : null;

  // foco fora do escopo (veio do mouse no cabeçalho, ou o item sumiu ao trocar
  // de aba): entra pelo primeiro item visível, em vez de saltar para o começo
  if (!origin) {
    return focusElement(findFirstVisibleCandidate(candidates) ?? candidates[0]);
  }

  return focusElement(findCandidateInDirection(origin, direction, candidates), direction);
};

export const focusFirstAvailable = () => focusElement(getFocusables()[0] ?? null);
