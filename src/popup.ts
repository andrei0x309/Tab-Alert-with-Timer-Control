import { mount } from 'svelte';
import Popup from './ui/Popup.svelte';
import './ui/style.css';

const target = document.getElementById('app');
if (!target) throw new Error('Popup root element was not found.');
mount(Popup, { target });
