import { Component, inject, signal } from '@angular/core';
import { SpeechRecognitionService } from './services/speech-recognition.service';

@Component({
  selector: 'app-speech-to-text',
  standalone: true,
  templateUrl: './speech-to-text.component.html',
  styleUrl: './speech-to-text.component.scss',
  providers: [SpeechRecognitionService],
})
export class SpeechToTextComponent {
  readonly speechService = inject(SpeechRecognitionService);
  readonly selectedLanguage = signal('en-US');

  readonly languages = [
    { code: 'en-US', label: 'English (US)' },
    { code: 'en-GB', label: 'English (UK)' },
    { code: 'en-IN', label: 'English (India)' },
    { code: 'hi-IN', label: 'Hindi' },
    { code: 'es-ES', label: 'Spanish' },
    { code: 'fr-FR', label: 'French' },
    { code: 'de-DE', label: 'German' },
    { code: 'ja-JP', label: 'Japanese' },
    { code: 'zh-CN', label: 'Chinese (Mandarin)' },
    { code: 'ar-SA', label: 'Arabic' },
  ];

  onLanguageChange(event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.selectedLanguage.set(select.value);
  }

  start(): void {
    this.speechService.startRecognition(this.selectedLanguage());
  }

  stop(): void {
    this.speechService.stopRecognition();
  }
}
