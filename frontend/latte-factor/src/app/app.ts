import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AppShellComponent } from './layouts/app-shell/app-shell.component';
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AppShellComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
