import { mount } from 'svelte';
import Options from './ui/Options.svelte';
import './ui/style.css';

const target = document.getElementById('app');
if (!target) throw new Error('Options root element was not found.');
mount(Options, { target });
