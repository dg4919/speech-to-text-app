import { Injectable, inject, signal, computed, OnDestroy } from '@angular/core';
import * as SpeechSDK from 'microsoft-cognitiveservices-speech-sdk';
import { SpeechTokenService } from '../../../core/services/speech-token.service';

export type RecognitionStatus = 'idle' | 'starting' | 'listening' | 'error';

@Injectable()
export class SpeechRecognitionService implements OnDestroy {
  private readonly tokenService = inject(SpeechTokenService);
  private recognizer: SpeechSDK.SpeechRecognizer | null = null;

  readonly status = signal<RecognitionStatus>('idle');
  readonly interimText = signal('');
  readonly finalText = signal('');
  readonly errorMessage = signal('');
  readonly isListening = computed(() => this.status() === 'listening');

  startRecognition(language: string = 'en-US'): void {
    if (this.recognizer) {
      return;
    }

    this.status.set('starting');
    this.errorMessage.set('');

    this.tokenService.getToken().subscribe({
      next: ({ token, region }) => {
        const cleanToken = token.replace(/^Bearer\s+/i, '').trim();
        const cleanRegion = region.trim();

        // Detect whether the backend returned a subscription key or an authorization token (JWT).
        // JWTs start with "eyJ" and are 100+ chars; subscription keys are short hex strings.
        const isSubscriptionKey = !cleanToken.startsWith('eyJ');
        const speechConfig = isSubscriptionKey
          ? SpeechSDK.SpeechConfig.fromSubscription(cleanToken, cleanRegion)
          : SpeechSDK.SpeechConfig.fromAuthorizationToken(cleanToken, cleanRegion);

        speechConfig.speechRecognitionLanguage = language;

        const audioConfig = SpeechSDK.AudioConfig.fromDefaultMicrophoneInput();
        this.recognizer = new SpeechSDK.SpeechRecognizer(speechConfig, audioConfig);

        this.recognizer.recognizing = (_s, e) => {
          if (e.result.reason === SpeechSDK.ResultReason.RecognizingSpeech) {
            this.interimText.set(e.result.text);
          }
        };

        this.recognizer.recognized = (_s, e) => {
          if (e.result.reason === SpeechSDK.ResultReason.RecognizedSpeech) {
            this.finalText.update(current => current + e.result.text + ' ');
            this.interimText.set('');
          } else if (e.result.reason === SpeechSDK.ResultReason.NoMatch) {
            this.interimText.set('');
          }
        };

        this.recognizer.canceled = (_s, e) => {
          if (e.reason === SpeechSDK.CancellationReason.Error) {
            this.errorMessage.set(`Recognition error: ${e.errorDetails}`);
            this.status.set('error');
          }
          this.disposeRecognizer();
        };

        this.recognizer.sessionStopped = () => {
          this.disposeRecognizer();
          this.status.set('idle');
        };

        this.recognizer.startContinuousRecognitionAsync(
          () => this.status.set('listening'),
          (err) => {
            this.errorMessage.set(`Failed to start: ${err}`);
            this.status.set('error');
            this.disposeRecognizer();
          }
        );
      },
      error: (err: { message?: string }) => {
        this.errorMessage.set(`Failed to fetch token: ${err.message || err}`);
        this.status.set('error');
      },
    });
  }

  stopRecognition(): void {
    if (!this.recognizer) {
      return;
    }
    this.recognizer.stopContinuousRecognitionAsync(
      () => {
        this.status.set('idle');
        this.disposeRecognizer();
      },
      (err) => {
        this.errorMessage.set(`Failed to stop: ${err}`);
        this.disposeRecognizer();
      }
    );
  }

  clearTranscript(): void {
    this.finalText.set('');
    this.interimText.set('');
  }

  ngOnDestroy(): void {
    this.disposeRecognizer();
  }

  private disposeRecognizer(): void {
    if (this.recognizer) {
      this.recognizer.close();
      this.recognizer = null;
    }
  }
}
