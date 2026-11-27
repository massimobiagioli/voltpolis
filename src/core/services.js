import { ThemeProvider } from './ThemeProvider.js';
import { SaveManager } from './SaveManager.js';
import { StateManager } from './StateManager.js';
import { AudioManager } from './AudioManager.js';
import { Analytics } from '../systems/Analytics.js';
import { SAVE_VERSION, STORAGE_NAMESPACE } from '../config/gameConfig.js';

export const theme = new ThemeProvider(window.VOLTPOLIS_THEME || {});
export const save = new SaveManager(STORAGE_NAMESPACE, SAVE_VERSION);
export const state = new StateManager({ save });
export const audio = new AudioManager();
export const analytics = new Analytics(window.VOLTPOLIS_TRACK);
