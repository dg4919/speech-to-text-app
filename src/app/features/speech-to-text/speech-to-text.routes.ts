import { Routes } from '@angular/router';

export const SPEECH_TO_TEXT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./speech-to-text.component').then(m => m.SpeechToTextComponent),
  },
];
