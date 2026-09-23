import { useEffect, useRef } from 'react';
import { usePaginationContext } from '@/global/contexts/ContextPaginationProvider';

type TabState = { scrollTop: number };

const INITIAL_TAB_STATE: TabState = { scrollTop: 0 };

/** Tempo máximo esperando a lista crescer o suficiente para restaurar a rolagem. */
const RESTORE_TIMEOUT_IN_MS = 1500;

const getScrollContainer = () => document.querySelector<HTMLElement>('[data-scroll-container="true"]');

/**
 * Cada aba (plataforma + tela) guarda a própria posição de leitura: quantas
 * páginas já tinham sido carregadas e onde a rolagem estava. Voltar para uma aba
 * devolve exatamente esse ponto; uma aba nunca visitada começa no topo.
 *
 * Sem isso o <main> é o mesmo elemento para todas as abas, então a rolagem da
 * aba anterior vazava para a nova e só depois era corrigida com um salto.
 */
export const useTabScrollMemory = ({ tabKey }: { tabKey: string }) => {
  const { gameFilteredLocal, resetToken } = usePaginationContext();

  const memoryRef = useRef(new Map<string, TabState>());
  const currentKeyRef = useRef(tabKey);
  const scrollTopRef = useRef(0);
  const pendingRef = useRef<TabState | null>(null);
  const pendingDeadlineRef = useRef(0);
  const resetTokenRef = useRef(resetToken);

  useEffect(() => {
    const container = getScrollContainer();

    if (!container) {
      return undefined;
    }

    const handleScroll = () => {
      scrollTopRef.current = container.scrollTop;
    };

    // Só um gesto explícito cancela a restauração pendente. Não dá para usar o
    // evento de scroll para isso: quando a lista da aba nova é menor, o próprio
    // navegador trunca a rolagem e dispara scroll sem ninguém ter mexido.
    const cancelPendingRestore = () => {
      pendingRef.current = null;
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    container.addEventListener('wheel', cancelPendingRestore, { passive: true });
    container.addEventListener('touchmove', cancelPendingRestore, { passive: true });

    return () => {
      container.removeEventListener('scroll', handleScroll);
      container.removeEventListener('wheel', cancelPendingRestore);
      container.removeEventListener('touchmove', cancelPendingRestore);
    };
  }, []);

  // troca de aba: guarda a atual e agenda a restauração da que está entrando
  useEffect(() => {
    if (currentKeyRef.current === tabKey) {
      return;
    }

    memoryRef.current.set(currentKeyRef.current, { scrollTop: scrollTopRef.current });

    currentKeyRef.current = tabKey;

    const saved = memoryRef.current.get(tabKey) ?? INITIAL_TAB_STATE;
    pendingRef.current = saved;
    pendingDeadlineRef.current = performance.now() + RESTORE_TIMEOUT_IN_MS;
  }, [tabKey]);

  // busca (ou qualquer reset explícito) dentro da mesma aba volta para o topo
  useEffect(() => {
    if (resetToken === resetTokenRef.current) {
      return;
    }

    resetTokenRef.current = resetToken;
    pendingRef.current = INITIAL_TAB_STATE;
    pendingDeadlineRef.current = performance.now() + RESTORE_TIMEOUT_IN_MS;
  }, [resetToken]);

  // A altura final só existe depois que a lista carrega E que a virtualização
  // mede os espaçadores - nada disso é um render que dê para observar por
  // dependência. Então a restauração insiste por frames até alcançar o alvo.
  useEffect(() => {
    if (!pendingRef.current) {
      return undefined;
    }

    let frame = 0;

    const applyPendingScroll = () => {
      const pending = pendingRef.current;
      const container = getScrollContainer();

      if (!pending || !container) {
        return;
      }

      const maxScrollTop = Math.max(container.scrollHeight - container.clientHeight, 0);
      const target = Math.min(pending.scrollTop, maxScrollTop);

      container.scrollTop = target;
      scrollTopRef.current = target;

      if (target >= pending.scrollTop || performance.now() > pendingDeadlineRef.current) {
        pendingRef.current = null;
        return;
      }

      frame = requestAnimationFrame(applyPendingScroll);
    };

    applyPendingScroll();

    return () => cancelAnimationFrame(frame);
  }, [tabKey, resetToken, gameFilteredLocal]);
};
