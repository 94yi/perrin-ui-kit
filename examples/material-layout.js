import {mountSpacingControl} from '../src/spacing-control.js';

mountSpacingControl({
  root: document.querySelector('#layout-example'),
  storageKey: 'perrin-material-preview-spacing-v1',
});

const sizeControl = document.querySelector('#preview-size');
const preview = document.querySelector('#type-preview');
sizeControl.addEventListener('change', () => {
  preview.style.fontSize = `${sizeControl.value}px`;
});
