import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { LucideLayoutDashboard, LucideList, LucideSettings, LucideTags } from '@lucide/angular';
import { NAVIGATION, SectionKey } from '../../core/models/navigation.model';
@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [LucideLayoutDashboard, LucideList, LucideSettings, LucideTags],
  templateUrl: './app-navigation.component.html',
  styleUrl: './app-navigation.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppNavigationComponent {
  readonly active = input.required<SectionKey>();
  readonly mobile = input(false);
  readonly navigate = output<SectionKey>();
  protected readonly navigation = NAVIGATION;
}
