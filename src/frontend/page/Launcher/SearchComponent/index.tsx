import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ButtonWithSound } from '@/components/organisms/ButtonSound';
import { useFiltersContext } from '@/global/contexts/ContextFiltersProvider';
import { useGlobalDataContext } from '@/global/contexts/ContextGlobalUtiLDataProvider';
import { handleClickSound, handleKeyboardSound, playSound } from '@/components/organisms/ButtonSound/sound';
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
import { ControllerStatus } from '@/components/organisms/ControllerStatus';
import { Modal } from '@/components/molecules/Modal';
import { VirtualKeyboard } from '@/components/organisms/VirtualKeyboard';
import { tailwindMerge } from '@/libs/tailwindMerge';
import { AeroLogo } from '@/components/molecules/AeroLogo';
import { SoundToggle } from '@/components/organisms/SoundToggle';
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
  'aero-gel aero-focus flex w-full items-center justify-start gap-3 rounded-[10px] px-4 py-[10px] text-size2 font-semibold';

const TILE_CLASS =
  'aero-gel aero-tile aero-focus flex min-h-[112px] flex-col items-center justify-center gap-2 px-4 py-4 text-size2 font-semibold';

const IconKeyboard = ({ className = 'size-5' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
    <rect x="2" y="5.5" width="20" height="13" rx="2.5" />
    <path d="M6 9.5h.01M10 9.5h.01M14 9.5h.01M18 9.5h.01M6 13h.01M18 13h.01M9 15.8h6" strokeLinecap="round" />
  </svg>
);

const IconMenu = () => (
  <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

const SEPARATOR = <div className="my-3 h-px w-full bg-gradient-to-r from-transparent via-[#7fb2e0] to-transparent" />;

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
  const [menuIsOpened, setMenuIsOpened] = useState<boolean>(false);

  // one window at a time: the menu closes before another one opens on top
  const openFromMenu = useCallback((open: () => void) => {
    setMenuIsOpened(false);
    open();
  }, []);
  const gamesWithoutImages = useMemo(
    () => gamesFiltered.filter((game) => !game.image).map((game) => game.name),
    [gamesFiltered],
  );

  const toggleScreen = useCallback(
    (screen: 'favorites' | 'time-game') => {
      playSound('toggle');
      setFilters((prev) => ({ ...prev, screen: prev.screen === screen ? 'home' : screen }));
    },
    [setFilters],
  );

  // X / F alterna favoritos, Y abre a busca e ☰ abre o menu
  useInputAction(
    'favorite',
    () => {
      toggleScreen('favorites');
      return true;
    },
    [toggleScreen],
  );

  useInputAction('options', () => {
    setMenuIsOpened(false);
    setKeyboardIsOpened((prev) => !prev);
    return true;
  });

  useInputAction('menu', () => {
    setMenuIsOpened((prev) => !prev);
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

      if (menuIsOpened) {
        setMenuIsOpened(false);
        return true;
      }

      if (input) {
        setInput('');
        return true;
      }

      return false;
    },
    [input, devOptionsIsOpened, keyboardIsOpened, menuIsOpened],
  );

  return (
    <div>
      {/* busca com teclado na tela: dá para digitar só com o controle ou no toque */}
      <Modal.Root isOpen={keyboardIsOpened} onClose={() => setKeyboardIsOpened(false)}>
        <Modal.Content>
          <Modal.DialogPanel
            windowTitle="Pesquisar"
            onClose={() => setKeyboardIsOpened(false)}
            className="w-[min(900px,94vw)]"
            bodyClassName="items-center px-10 py-7">
            <Modal.DialogTitle className="sr-only">Pesquisar</Modal.DialogTitle>

            <div className="aero-field flex min-h-[60px] w-full items-center gap-3 px-6">
              <span className="flex-1 truncate text-[26px] font-semibold">
                {input || <span className="text-[color:var(--aero-ink-faint)]">Digite o nome do jogo...</span>}
              </span>
              <span className="shrink-0 text-size1 text-[color:var(--aero-ink-soft)]">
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
              className="aero-gel aero-gel-blue aero-focus mt-7 px-12 py-3 text-size2 font-semibold">
              Ver resultados
            </ButtonWithSound>
          </Modal.DialogPanel>
        </Modal.Content>
      </Modal.Root>

      <Modal.Root isOpen={devOptionsIsOpened} onClose={() => setDevOptionsIsOppened(false)}>
        <Modal.Content>
          <Modal.DialogPanel
            windowTitle="Opções rápidas"
            onClose={() => setDevOptionsIsOppened(false)}
            className="max-h-[86vh] w-[620px]"
            bodyClassName="aero-scrollbar gap-2 overflow-y-auto px-7 py-5">
            <Modal.DialogTitle className="sr-only">Opções rápidas</Modal.DialogTitle>

            <ButtonWithSound
              onClick={() => window.electron.openFolder(PATH_GAME_ASSETS_FOLDER)}
              className={QUICK_OPTION_CLASS}>
              <Icon.Galery /> Abrir Game Assets
            </ButtonWithSound>

            <ButtonWithSound
              onClick={() => window.electron.openFolder(PATH_PLATFORM_ASSETS_FOLDER)}
              className={QUICK_OPTION_CLASS}>
              <Icon.Galery /> Abrir Plataforms Assets
            </ButtonWithSound>

            {SEPARATOR}

            <ButtonWithSound
              onClick={() => window.electron.openFolder(FILE_PATH_PLATFORMS)}
              className={QUICK_OPTION_CLASS}>
              <Icon.Json /> Abrir plataforms.json
            </ButtonWithSound>

            <ButtonWithSound
              onClick={() => window.electron.openFolder(FILE_PATH_DESCRIPTIONS)}
              className={QUICK_OPTION_CLASS}>
              <Icon.Json /> Abrir descriptions.json
            </ButtonWithSound>

            <ButtonWithSound
              onClick={() => window.electron.openFolder(FILE_PATH_RUNNER_BY_FOLDER)}
              className={QUICK_OPTION_CLASS}>
              <Icon.Json /> Abrir runnersByFolder.json
            </ButtonWithSound>

            <ButtonWithSound onClick={() => window.electron.openFolder(FILE_PATH_USER)} className={QUICK_OPTION_CLASS}>
              <Icon.Json /> Abrir user.json
            </ButtonWithSound>

            <ButtonWithSound onClick={() => window.electron.openFolder(FILE_PATH_GAMES)} className={QUICK_OPTION_CLASS}>
              <Icon.Json /> Abrir cache de games, games.json
            </ButtonWithSound>

            {SEPARATOR}

            <ButtonWithSound
              onClick={() => window.electron.openFolder(PATH_CONTENT_GAMES_FOLDER)}
              className={QUICK_OPTION_CLASS}>
              <Icon.Game /> Abrir pasta de jogos
            </ButtonWithSound>

            <ButtonWithSound
              onClick={() => window.electron.openFolder(PATH_CONTENT_RUNNERS_FOLDER)}
              className={QUICK_OPTION_CLASS}>
              <Icon.Emulator /> Abrir pasta de emuladores
            </ButtonWithSound>

            <div className="mt-6 flex flex-col">
              <div className="text-size1 text-[color:var(--aero-ink-soft)]">
                Games sem imagem nesse filtro: {gamesWithoutImages.length}
              </div>

              <textarea
                rows={8}
                readOnly
                className="aero-scrollbar mt-2 rounded-lg border border-[#7fb2e0] bg-white p-3 text-[color:var(--aero-ink)] shadow-[inset_0_2px_4px_rgba(0,50,110,0.15)]"
                value={gamesWithoutImages.join('\n')}
              />
            </div>
          </Modal.DialogPanel>
        </Modal.Content>
      </Modal.Root>

      {/* the menu: search, views, library, sound and settings in one Aero window */}
      <Modal.Root isOpen={menuIsOpened} onClose={() => setMenuIsOpened(false)}>
        <Modal.Content>
          <Modal.DialogPanel
            windowTitle="Menu"
            onClose={() => setMenuIsOpened(false)}
            className="w-[min(760px,94vw)]"
            bodyClassName="gap-5 px-8 py-7">
            <Modal.DialogTitle className="sr-only">Menu</Modal.DialogTitle>

            <section className="flex flex-col gap-2">
              <span className="text-size1 font-semibold text-[color:var(--aero-ink-soft)]">Pesquisar</span>

              <div className="aero-field aero-focus-within flex h-[54px] items-center px-5">
                <Icon.MagnifyingGlass className="mr-3 size-6 shrink-0 text-[#2f7fd0]" />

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
                      openFromMenu(() => setKeyboardIsOpened(true));
                    }
                  }}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      setMenuIsOpened(false);
                    }
                  }}
                  onChange={(event) => {
                    setInput(event.target.value);
                    handleKeyboardSound();
                  }}
                  placeholder="Nome do jogo..."
                  className="w-full bg-transparent text-size4 text-[color:var(--aero-ink)] placeholder:text-[color:var(--aero-ink-faint)] focus:outline-none"
                />

                {input ? (
                  <ButtonWithSound
                    className="aero-orb aero-focus ml-2 size-9"
                    aria-label="limpar busca"
                    onClick={() => setInput('')}>
                    <Icon.XMark className="size-5" />
                  </ButtonWithSound>
                ) : undefined}

                <ButtonWithSound
                  title="Teclado na tela"
                  aria-label="abrir teclado na tela"
                  onClick={() => openFromMenu(() => setKeyboardIsOpened(true))}
                  className="aero-orb aero-focus ml-2 size-9">
                  <IconKeyboard />
                </ButtonWithSound>
              </div>

              <span className="text-size1 text-[color:var(--aero-ink-soft)]">
                {gamesFiltered.length} {gamesFiltered.length === 1 ? 'resultado' : 'resultados'}
              </span>
            </section>

            <section className="grid grid-cols-3 gap-4">
              <ButtonWithSound
                onClick={() => toggleScreen('favorites')}
                name="favoritos"
                aria-pressed={filters.screen === 'favorites'}
                className={tailwindMerge(TILE_CLASS, filters.screen === 'favorites' ? 'aero-gel-blue' : '')}>
                <Icon.Star
                  className={
                    filters.screen === 'favorites' ? 'size-8 fill-[#ffd23f] stroke-[#a77700]' : 'size-8 stroke-current'
                  }
                />
                Favoritos
              </ButtonWithSound>

              <ButtonWithSound
                onClick={() => toggleScreen('time-game')}
                name="por-tempo-de-jogo"
                aria-pressed={filters.screen === 'time-game'}
                className={tailwindMerge(TILE_CLASS, filters.screen === 'time-game' ? 'aero-gel-blue' : '')}>
                <Icon.Clock className="size-8" />
                Tempo de jogo
              </ButtonWithSound>

              <SyncFiles className={TILE_CLASS} label="Atualizar biblioteca" />

              <SoundToggle className={TILE_CLASS} activeClassName="aero-gel-blue" showLabel />

              <ButtonWithSound
                onClick={() => openFromMenu(() => setDevOptionsIsOppened(true))}
                name="dev"
                className={TILE_CLASS}>
                <Icon.Config className="text-[32px]" />
                Configurações
              </ButtonWithSound>

              <ButtonWithSound
                onClick={() => setMenuIsOpened(false)}
                className={tailwindMerge(TILE_CLASS, 'aero-gel-green')}>
                <Icon.Play className="size-8" />
                Ver jogos
              </ButtonWithSound>
            </section>
          </Modal.DialogPanel>
        </Modal.Content>
      </Modal.Root>

      <header className="aero-bar relative z-40 px-8 pb-2 pt-3">
        <div className="flex items-center justify-between gap-4">
          <AeroLogo />

          <div className="flex items-center gap-3">
            <ControllerStatus />

            <ButtonWithSound
              onClick={() => setMenuIsOpened(true)}
              title="Menu"
              aria-label="abrir o menu"
              className="aero-gel aero-gel-blue aero-focus flex items-center gap-2 py-[7px] pl-4 pr-5 text-size2 font-semibold">
              <IconMenu />
              Menu
            </ButtonWithSound>
          </div>
        </div>

        <div className="mt-1">
          <PlataformList />
        </div>

        {/* resumo: quantos jogos e o que está filtrando, cada filtro sai com um clique */}
        <div className="flex min-h-[34px] select-none flex-wrap items-center gap-3 text-size1 text-[color:var(--aero-ink-soft)]">
          <span className="font-semibold">
            {gamesFiltered.length} {gamesFiltered.length === 1 ? 'jogo' : 'jogos'}
          </span>

          {input ? (
            <ButtonWithSound
              className="aero-gel aero-focus flex items-center gap-2 px-3 py-[3px] text-size1"
              title="limpar busca"
              onClick={() => setInput('')}>
              <Icon.MagnifyingGlass className="size-4" />
              {input}
              <Icon.XMark className="size-4" />
            </ButtonWithSound>
          ) : undefined}

          {filters.screen !== 'home' ? (
            <ButtonWithSound
              className="aero-gel aero-gel-blue aero-focus flex items-center gap-2 px-3 py-[3px] text-size1"
              title="voltar para todos os jogos"
              onClick={() => toggleScreen(filters.screen as 'favorites' | 'time-game')}>
              {filters.screen === 'favorites' ? 'Favoritos' : 'Tempo de jogo'}
              <Icon.XMark className="size-4" />
            </ButtonWithSound>
          ) : undefined}

          {filters.platform?.folder?.length ? (
            <div className="flex items-center gap-2">
              <span className="text-[color:var(--aero-ink-faint)]">•</span>
              {filters.platform.folder.map((folder) => (
                <ButtonWithSound
                  key={folder}
                  className="aero-gel aero-focus flex items-center gap-2 px-3 py-[3px] text-size1"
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
