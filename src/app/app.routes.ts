import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'speech-to-text',
    pathMatch: 'full',
  },
  {
    path: 'speech-to-text',
    loadChildren: () =>
      import('./features/speech-to-text/speech-to-text.routes').then(m => m.SPEECH_TO_TEXT_ROUTES),
  },
];
