import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideCoffee, LucidePlus } from '@lucide/angular';
import { AppNavigationComponent } from '../app-navigation/app-navigation.component';
import { SectionKey } from '../../core/models/navigation.model';
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [LucideCoffee, LucidePlus, AppNavigationComponent],
  templateUrl: './app-header.component.html',
  styleUrl: './app-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppHeaderComponent {
  readonly currentSection = input.required<SectionKey>();
  readonly demoMode = input(false);
  readonly setupRequired = input(true);
  readonly navigate = output<SectionKey>();
  readonly addExpense = output<void>();
}
