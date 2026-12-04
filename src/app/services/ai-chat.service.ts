import { HttpClient } from "@angular/common/http";
import { inject, Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { environment } from "src/environments/environment";

export interface ChatResponse {
    reply: string
}

@Injectable({
    providedIn: 'root'
})
export class AiChatService {
    private readonly API_URL = `${environment.apiUrl}/ai/chat`;
    private readonly http = inject(HttpClient);

    sendMessage(message: string): Observable<ChatResponse> {
        return this.http.post<ChatResponse>(this.API_URL, {message});
    }

    clearMemory(): Observable<void> {
        return this.http.delete<void>(`${this.API_URL}/memory`);
    }
}