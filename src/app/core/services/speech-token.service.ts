import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { SpeechTokenResponse } from '../models/speech-token.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SpeechTokenService {
  private readonly http = inject(HttpClient);

  getToken(): Observable<SpeechTokenResponse> {
    return this.http.get<SpeechTokenResponse>(`${environment.apiUrl}/speech/token`);
  }
}
