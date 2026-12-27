import {openRooms} from './store.mjs';
import {createActivityAPI as engine} from './engine.mjs';
export const createActivityAPI=(options={})=>engine({rooms:options.rooms??openRooms(),...options});
