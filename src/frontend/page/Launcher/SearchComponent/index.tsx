import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { useFiltersContext } from '@/global/contexts/ContextFiltersProvider';
import { useGlobalDataContext } from '@/global/contexts/ContextGlobalUtiLDataProvider';
import { handleClickSound, handleKeyboardSound } from '@/components/organisms/ButtonSound/sound';
import { SyncFiles } from '@/components/organisms/SyncFiles';
import { callFilterWorker } from '@/frontend/workers/callFilterWorker';
import { useDebounce } from '@/hooks/useDebounce';
import { Icon } from '@/icons/index';
import { onlyLettersAndNumbers } from '@/scrapper/utilsv2';
import { useUserData } from '@/global/contexts/ContextUserDataProvider';
import { useInLoadingContext } from '@/global/contexts/ContextInLoadingProvider';
import { usePaginationContext } from '@/global/contexts/ContextPaginationProvider';
import { useInputAction, useInputContext } from '@/global/contexts/ContextInputProvider';
import { GamesType } from '@/types/all';
import { PlataformList } from '@/page/Launcher/PlataformList';
import { Modal } from '@/components/molecules/Modal';
import { VirtualKeyboard } from '@/components/organisms/VirtualKeyboard';
import { tailwindMerge } from '@/libs/tailwindMerge';
import {
  FILE_PATH_DESCRIPTIONS,
  FILE_PATH_GAMES,
  FILE_PATH_PLATFORMS,
  FILE_PATH_RUNNER_BY_FOLDER,
  FILE_PATH_USER,
  PATH_CONTENT_GAMES_FOLDER,
  PATH_CONTENT_RUNNERS_FOLDER,
  PATH_GAME_ASSETS_FOLDER,
  PATH_PLATFORM_ASSETS_FOLDER,
} from '@/config/index';

const seedDay = Number(new Date().toLocaleString().split(',')[0].replace(/\//g, ''));

const QUICK_OPTION_CLASS =
  'flex w-full items-center justify-start gap-3 rounded-xl px-4 py-3 text-size2 font-semibold text-white/75 ' +
  'hover:bg-white/10 hover:text-white focus:bg-white/[0.16] focus:text-white focus:shadow-focus';

const TOOL_BUTTON_CLASS =
  'flex size-[46px] items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-white/70 ' +
  'hover:bg-white/[0.14] hover:text-white focus:bg-white/[0.18] focus:text-white focus:scale-105 focus:border-white/70 focus:shadow-focus';

const Clock = () => {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 20_000);
    return () => clearInterval(interval);
  }, []);

  return (
    <span className="text-size2 tabular-nums text-white/80">
      {now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
    </span>
  );
};

const ControllerBadge = () => {
  const { connectedGamepads, inputMode } = useInputContext();

  const label = (() => {
    if (!connectedGamepads.length) {
      return inputMode === 'pointer' ? 'Mouse / Toque' : 'Teclado';
    }

    const kindLabels: Record<string, string> = { playstation: 'PS5', xbox: 'Xbox', generic: 'Controle' };
    const kinds = connectedGamepads.map((pad) => kindLabels[pad.kind] ?? 'Controle');

    return Array.from(new Set(kinds)).join(' + ');
  })();

  return (
    <span className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-3 py-1 text-[13px] uppercase tracking-[0.12em] text-white/65">
      <span
        className={tailwindMerge(
          'size-[8px] rounded-full',
          connectedGamepads.length ? 'bg-emerald-400 shadow-[0_0_10px_2px_rgba(52,211,153,0.6)]' : 'bg-white/40',
        )}
      />
      {label}
    </span>
  );
};

export const SearchComponent = ({ gamesByPlatform }: { gamesByPlatform: GamesType[] }) => {
  const { filters, setFilters } = useFiltersContext();
  const { globalData } = useGlobalDataContext();
  const { userData } = useUserData();
  const { inputMode } = useInputContext();
  const [input, setInput] = useState('');
  const { debouncedValue, isLoading: isLoadingDebouncing } = useDebounce(onlyLettersAndNumbers(input));
  const [gamesFiltered, setGamesFiltered] = useState<GamesType[]>([]);
  const workerRef = useRef<Worker>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (workerRef.current) {
      workerRef.current.terminate();
    }

    const handler = async () => {
      setIsLoading(true);
      workerRef.current = callFilterWorker(
        gamesByPlatform,
        { ...filters, seedDay, searchTerm: debouncedValue },
        userData,
        (gameFiltered) => {
          setGamesFiltered(gameFiltered);
          setIsLoading(false);
          workerRef.current = null;
        },
      );
    };

    handler();

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
      }
    };
  }, [gamesByPlatform, filters, debouncedValue, globalData.games]);

  const { resetPagination, updateGameFilteredLocal } = usePaginationContext();

  useEffect(() => {
    updateGameFilteredLocal(gamesFiltered);
  }, [gamesFiltered]);

  useEffect(() => {
    resetPagination();
  }, [debouncedValue]);

  const { updateLoadingState } = useInLoadingContext();

  useEffect(() => {
    updateLoadingState(isLoadingDebouncing || isLoading);
  }, [isLoadingDebouncing, isLoading]);

  const [devOptionsIsOpened, setDevOptionsIsOppened] = useState<boolean>(false);
  const [keyboardIsOpened, setKeyboardIsOpened] = useState<boolean>(false);
  const gamesWithoutImages = useMemo(
    () => gamesFiltered.filter((game) => !game.image).map((game) => game.name),
    [gamesFiltered],
  );

  const toggleScreen = useCallback(
    (screen: 'favorites' | 'time-game') => {
      setFilters((prev) => ({ ...prev, screen: prev.screen === screen ? 'home' : screen }));
    },
    [setFilters],
  );

  // □ / F alterna favoritos, △ e Options abrem as opções rápidas
  useInputAction('favorite', () => {
    toggleScreen('favorites');
    return true;
  }, [toggleScreen]);

  useInputAction('options', () => {
    setDevOptionsIsOppened((prev) => !prev);
    return true;
  });

  // ☰ (Options/Start) abre a busca com teclado na tela
  useInputAction('menu', () => {
    setKeyboardIsOpened((prev) => !prev);
    return true;
  });

  // ◯ / Esc limpa a busca antes de qualquer outra coisa
  useInputAction(
    'back',
    () => {
      if (keyboardIsOpened) {
        setKeyboardIsOpened(false);
        return true;
      }

      if (devOptionsIsOpened) {
        setDevOptionsIsOppened(false);
        return true;
      }

      if (input) {
        setInput('');
        return true;
      }

      return false;
    },
    [input, devOptionsIsOpened, keyboardIsOpened],
  );

  const platformLabel = filters.platform?.name ?? 'Todos os sistemas';

  return (
    <div>
      {/* busca com teclado na tela: dá para digitar só com o controle ou no toque */}
      <Modal.Root isOpen={keyboardIsOpened} onClose={() => setKeyboardIsOpened(false)}>
        <Modal.Content>
          <Modal.DialogPanel className="flex w-[min(900px,94vw)] flex-col items-center px-10 py-8">
            <Modal.DialogTitle className="text-size1 uppercase tracking-[0.18em] text-white/50">
              Pesquisar
            </Modal.DialogTitle>

            <div className="mt-4 flex min-h-[64px] w-full items-center gap-3 rounded-2xl border border-white/15 bg-black/40 px-6">
              <span className="flex-1 truncate text-[28px] font-semibold text-white">
                {input || <span className="text-white/30">Digite o nome do jogo...</span>}
              </span>
              <span className="shrink-0 text-size1 uppercase tracking-[0.14em] text-white/45">
                {gamesFiltered.length} {gamesFiltered.length === 1 ? 'resultado' : 'resultados'}
              </span>
            </div>

            <div className="mt-6">
              <VirtualKeyboard
                onKey={(key) => {
                  setInput((prev) => `${prev}${key.toLowerCase()}`.slice(0, 60));
                  handleKeyboardSound();
                }}
                onBackspace={() => setInput((prev) => prev.slice(0, -1))}
                onClear={() => setInput('')}
              />
            </div>

            <ButtonWithSound
              onClick={() => setKeyboardIsOpened(false)}
              className="mt-7 rounded-full bg-white px-10 py-3 text-size2 font-semibold text-deep-900 focus:scale-[1.03] focus:shadow-focus">
              Ver resultados
            </ButtonWithSound>
          </Modal.DialogPanel>
        </Modal.Content>
      </Modal.Root>

      <Modal.Root isOpen={devOptionsIsOpened} onClose={() => setDevOptionsIsOppened(false)}>
        <Modal.Content>
          <Modal.DialogPanel className="flex max-h-[86vh] w-[620px] flex-col overflow-y-auto vertical-scrollbar px-8 py-7">
            <Modal.DialogTitle className="text-center text-size6 font-semibold tracking-wide">
              Opções Rápidas
            </Modal.DialogTitle>

            <div className="my-4 h-px w-full bg-white/10" />

            <ButtonWithSound onClick={() => window.electron.openFolder(PATH_GAME_ASSETS_FOLDER)} className={QUICK_OPTION_CLASS}>
              <Icon.Galery /> Abrir Game Assets
            </ButtonWithSound>

            <ButtonWithSound onClick={() => window.electron.openFolder(PATH_PLATFORM_ASSETS_FOLDER)} className={QUICK_OPTION_CLASS}>
              <Icon.Galery /> Abrir Plataforms Assets
            </ButtonWithSound>

            <div className="my-4 h-px w-full bg-white/10" />

            <ButtonWithSound onClick={() => window.electron.openFolder(FILE_PATH_PLATFORMS)} className={QUICK_OPTION_CLASS}>
              <Icon.Json /> Abrir plataforms.json
            </ButtonWithSound>

            <ButtonWithSound onClick={() => window.electron.openFolder(FILE_PATH_DESCRIPTIONS)} className={QUICK_OPTION_CLASS}>
              <Icon.Json /> Abrir descriptions.json
            </ButtonWithSound>

            <ButtonWithSound onClick={() => window.electron.openFolder(FILE_PATH_RUNNER_BY_FOLDER)} className={QUICK_OPTION_CLASS}>
              <Icon.Json /> Abrir runnersByFolder.json
            </ButtonWithSound>

            <ButtonWithSound onClick={() => window.electron.openFolder(FILE_PATH_USER)} className={QUICK_OPTION_CLASS}>
              <Icon.Json /> Abrir user.json
            </ButtonWithSound>

            <ButtonWithSound onClick={() => window.electron.openFolder(FILE_PATH_GAMES)} className={QUICK_OPTION_CLASS}>
              <Icon.Json /> Abrir cache de games, games.json
            </ButtonWithSound>

            <div className="my-4 h-px w-full bg-white/10" />

            <ButtonWithSound onClick={() => window.electron.openFolder(PATH_CONTENT_GAMES_FOLDER)} className={QUICK_OPTION_CLASS}>
              <Icon.Game /> Abrir pasta de jogos
            </ButtonWithSound>

            <ButtonWithSound onClick={() => window.electron.openFolder(PATH_CONTENT_RUNNERS_FOLDER)} className={QUICK_OPTION_CLASS}>
              <Icon.Emulator /> Abrir pasta de emuladores
            </ButtonWithSound>

            <div className="mt-6 flex flex-col">
              <div className="text-size1 uppercase tracking-[0.14em] text-white/50">
                Games sem imagem nesse filtro: {gamesWithoutImages.length}
              </div>

              <textarea
                rows={8}
                readOnly
                className="vertical-scrollbar mt-2 rounded-xl border border-white/15 bg-black/30 p-3 text-white/80"
                value={gamesWithoutImages.join('\n')}
              />
            </div>
          </Modal.DialogPanel>
        </Modal.Content>
      </Modal.Root>

      <header className="relative z-40 border-b border-white/10 bg-gradient-to-b from-black/55 to-black/10 px-8 pb-3 pt-4 backdrop-blur-2xl">
        {/* linha de status, como a faixa superior do console */}
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-3">
            <h1 className="text-size4 font-semibold uppercase tracking-[0.42em] text-white">Retrostation</h1>
            <span className="text-size1 text-white/45">{platformLabel}</span>
          </div>

          <div className="flex items-center gap-4">
            <ControllerBadge />
            <Clock />
          </div>
        </div>

        <div className="mt-2">
          <PlataformList />
        </div>

        {/* busca + atalhos principais */}
        <div className="mt-3 flex items-center gap-4">
          <div className="group relative flex h-[52px] flex-1 items-center rounded-full border border-white/10 bg-white/[0.05] px-5 backdrop-blur-md focus-within:border-white/60 focus-within:bg-white/[0.12] focus-within:shadow-focus">
            <Icon.CursorArrowRipple className="mr-3 size-6 shrink-0 text-white/50" />

            <input
              ref={inputRef}
              type="text"
              name="BARRA DE PESQUISA"
              id="BARRA DE PESQUISA"
              value={input}
              onClick={() => {
                handleClickSound();

                // com o controle não dá para digitar: abre o teclado na tela
                if (inputMode === 'gamepad') {
                  setKeyboardIsOpened(true);
                }
              }}
              onChange={(event) => {
                setInput(event.target.value);
                handleKeyboardSound();
              }}
              placeholder="Pesquisar jogos..."
              className="w-full bg-transparent text-size4 text-white placeholder:text-white/35 focus:outline-none"
            />

            {input ? (
              <ButtonWithSound
                className="ml-2 flex size-9 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white focus:bg-white/20 focus:text-white"
                aria-label="limpar busca"
                onClick={() => setInput('')}>
                <Icon.XCircle className="size-6" />
              </ButtonWithSound>
            ) : undefined}

            <ButtonWithSound
              title="Teclado na tela"
              aria-label="abrir teclado na tela"
              onClick={() => setKeyboardIsOpened(true)}
              className="ml-1 flex size-9 items-center justify-center rounded-full text-white/60 hover:bg-white/10 hover:text-white focus:bg-white/20 focus:text-white">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.7">
                <rect x="2" y="5.5" width="20" height="13" rx="2.5" />
                <path d="M6 9.5h.01M10 9.5h.01M14 9.5h.01M18 9.5h.01M6 13h.01M18 13h.01M9 15.8h6" strokeLinecap="round" />
              </svg>
            </ButtonWithSound>
          </div>

          <div className="flex items-center gap-2">
            <SyncFiles />

            <ButtonWithSound
              onClick={() => toggleScreen('favorites')}
              name="favoritos"
              title="Favoritos"
              className={tailwindMerge(
                TOOL_BUTTON_CLASS,
                filters.screen === 'favorites' ? 'border-white/60 bg-white/[0.18] text-white' : '',
              )}>
              {filters.screen === 'favorites' ? (
                <Icon.Star className="fill-yellow-400 stroke-white/30" />
              ) : (
                <Icon.Star className="stroke-current" />
              )}
            </ButtonWithSound>

            <ButtonWithSound
              onClick={() => toggleScreen('time-game')}
              name="por-tempo-de-jogo"
              title="Por tempo de jogo"
              className={tailwindMerge(
                TOOL_BUTTON_CLASS,
                filters.screen === 'time-game' ? 'border-white/60 bg-white/[0.18] text-white' : '',
              )}>
              <svg
                stroke="currentColor"
                fill="currentColor"
                strokeWidth="0"
                viewBox="0 0 24 24"
                height="23px"
                width="23px"
                xmlns="http://www.w3.org/2000/svg">
                <path fill="none" d="M0 0h24v24H0z" />
                <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z" />
                <path d="M12.5 7H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
              </svg>
            </ButtonWithSound>

            <ButtonWithSound
              onClick={() => setDevOptionsIsOppened(true)}
              name="dev"
              title="Opções rápidas"
              className={TOOL_BUTTON_CLASS}>
              <Icon.Config className="text-size5" />
            </ButtonWithSound>
          </div>
        </div>

        {/* resumo dos resultados */}
        <div className="mt-2 flex min-h-[34px] select-none items-center gap-3 text-size1 text-white/50">
          <span className="uppercase tracking-[0.14em]">{gamesFiltered.length} jogos</span>

          {filters.platform?.folder?.length ? (
            <div className="flex items-center gap-2">
              <span className="text-white/25">•</span>
              {filters.platform.folder.map((folder) => (
                <ButtonWithSound
                  key={folder}
                  className="flex items-center gap-2 rounded-full px-3 py-1 text-white/55 hover:bg-white/10 hover:text-white focus:bg-white/[0.18] focus:text-white focus:shadow-focus"
                  onClick={() => window.electron.openFolder(`${PATH_CONTENT_GAMES_FOLDER}/${folder}`)}>
                  <Icon.Folder />
                  {folder}
                </ButtonWithSound>
              ))}
            </div>
          ) : undefined}
        </div>
      </header>
    </div>
  );
};
