import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideCoffee } from '@lucide/angular';
import { AppNavigationComponent } from '../app-navigation/app-navigation.component';
import { SectionKey } from '../../core/models/navigation.model';
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [LucideCoffee, AppNavigationComponent],
  templateUrl: './app-header.component.html',
  styleUrl: './app-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppHeaderComponent {
  readonly currentSection = input.required<SectionKey>();
  readonly demoMode = input(false);
  readonly setupRequired = input(false);
  readonly navigate = output<SectionKey>();
}
