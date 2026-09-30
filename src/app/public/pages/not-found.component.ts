import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './not-found.component.html',
  styles: [`.nf { min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 24px; background: var(--mn-canvas); }
    .code { font-size: 6rem; font-weight: 800; background: var(--mn-gradient); -webkit-background-clip: text; background-clip: text; color: transparent; line-height: 1; }`]
})
export class NotFoundComponent {}
