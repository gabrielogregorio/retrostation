export const DIR_STATIC_FILES = `./static`;

export const LOCAL_FILES = `../`;

// =============== ASSETS ===============
export const PATH_ASSETS_FOLDER = `${LOCAL_FILES}assets`;
export const PATH_GAME_ASSETS_FOLDER = `${LOCAL_FILES}assets/games`;
export const PATH_PLATFORM_ASSETS_FOLDER = `${LOCAL_FILES}assets/platforms`;

export const PATH_API_GAME_ASSETS_FOLDER = `/assets/games/`;
export const PATH_API_PLATFORMS_ASSETS_FOLDER = `/assets/platforms/`;

// ============== CONTENT ===============
export const PATH_CONTENT_GAMES_FOLDER = `${LOCAL_FILES}content/games`;
export const PATH_CONTENT_RUNNERS_FOLDER = `${LOCAL_FILES}content/runners`;

// ============ CONFIG_FILES ============
export const FILE_PATH_PLATFORMS = `${LOCAL_FILES}config/platforms.json`;
export const FILE_PATH_DESCRIPTIONS = `${LOCAL_FILES}config/descriptions.json`;
export const FILE_PATH_RUNNER_BY_FOLDER = `${LOCAL_FILES}config/runnersByFolder.json`;
export const FILE_PATH_USER = `${LOCAL_FILES}config/user.json`;

// ================ CACHE ===============
export const FILE_PATH_GAMES = `${LOCAL_FILES}cache/games.json`;
export const FILE_PATH_GAMES_WITHOUT_IMAGE = `${LOCAL_FILES}cache/games-without-image.txt`;

// =============== GENERICS ===============
// Faixa dinâmica (49152-65535), fora do alcance de servidores de dev.
// Se ainda assim estiver ocupada, o servidor cai para uma porta livre
// qualquer e informa o renderer - ver backend/server.
export const DEFAULT_API_PORT = 49737;
