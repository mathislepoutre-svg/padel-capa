import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-confetti-overlay',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confetti-overlay.html',
  styleUrl: './confetti-overlay.scss',
})
export class ConfettiOverlay implements OnInit {
  confettiPieces = signal<Array<{color: string, left: string, delay: string, duration: string}>>([]);
  visible = signal(true);

  ngOnInit() {
    this.generateConfetti();
    // Auto-hide after 4 seconds
    setTimeout(() => {
      this.visible.set(false);
    }, 4000);
  }

  generateConfetti() {
    const colors = ['#00d4ff', '#ffd700', '#00ff88', '#ff00ff', '#ff6b6b'];
    const pieces = [];

    for (let i = 0; i < 50; i++) {
      pieces.push({
        color: colors[Math.floor(Math.random() * colors.length)],
        left: `${Math.random() * 100}%`,
        delay: `${Math.random() * 2}s`,
        duration: `${3 + Math.random() * 2}s`
      });
    }

    this.confettiPieces.set(pieces);
  }
}
