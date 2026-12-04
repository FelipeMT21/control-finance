import { CommonModule } from '@angular/common';
import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { ToastrService } from 'ngx-toastr';
import { AiChatService } from 'src/app/services/ai-chat.service';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  timestamp: Date;
}

@Component({
  selector: 'app-ai-chat',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ai-chat.component.html',
  styleUrl: './ai-chat.component.css'
})
export class AiChatComponent {
  private readonly aiChatService = inject(AiChatService);
  private readonly toastr = inject(ToastrService);
  private readonly messagesContainer = viewChild<ElementRef<HTMLDivElement>>('messagesContainer');

  isOpen = signal(false);
  isLoading = signal(false);
  inputText = signal('');

  private readonly initialGreeting: ChatMessage = {
    role: 'assistant',
    text: 'Olá! Sou o **Vault AI**. Pergunte sobre seus maiores gastos, faturas ou resumos mensais.',
    timestamp: new Date()
  };

  messages = signal<ChatMessage[]>([this.initialGreeting]);

  quickSuggestions = [
    '3 maiores gastos deste mês',
    'Resumo das despesas do mês'
  ];

  toggleChat(): void {
    this.isOpen.update(v => !v);
    if (this.isOpen()) {
      this.scrollToBottom();
    }
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    this.send(this.inputText());
  }

  send(rawText: string): void {
    const text = rawText.trim();
    if (!text || this.isLoading()) return;

    this.messages.update(list => [...list, { role: 'user', text, timestamp: new Date() }]);
    this.inputText.set('');
    this.isLoading.set(true);
    this.scrollToBottom();

    this.aiChatService.sendMessage(text).subscribe({
      next: res => {
        this.messages.update(list => [
          ...list,
          { role: 'assistant', text: res.reply, timestamp: new Date() }
        ]);
        this.isLoading.set(false);
        this.scrollToBottom();
      },
      error: err => {
        this.isLoading.set(false);
        const msg =
          err.status === 429
            ? 'Limite diário da IA atingido. Tente novamente mais tarde.'
            : 'Erro ao consultar o assistente financeiro.';
        this.toastr.error(msg);
      }
    });
  }

  resetConversation(): void {
    this.aiChatService.clearMemory().subscribe({
      next: () => {
        this.messages.set([{ ...this.initialGreeting, timestamp: new Date() }]);
        this.toastr.info('Memória da conversa limpa.');
      },
      error: () => {
        this.toastr.error('Não foi possível limpar a memória.');
      }
    });
  }

  formatBold(text: string): { text: string; bold: boolean }[] {
    return text.split('**').map((part, index) => ({
      text: part,
      bold: index % 2 === 1
    }));
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      const el = this.messagesContainer()?.nativeElement;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    }, 50);
  }
}