import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { LucideSearch, LucideTags, LucideList, LucideChevronDown } from '@lucide/angular';
@Component({
  selector: 'app-movement-toolbar',
  standalone: true,
  imports: [ReactiveFormsModule, LucideSearch, LucideTags, LucideList, LucideChevronDown],
  templateUrl: './movement-toolbar.component.html',
  styleUrl: './movement-toolbar.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovementToolbarComponent {
  readonly searchControl = input.required<FormControl<string>>();
  readonly categoryLabel = input.required<string>();
  readonly sortLabel = input.required<string>();
  readonly openMenu = input<'category' | 'sort' | null>(null);
  readonly toggle = output<'category' | 'sort'>();
  readonly triggerKeydown = output<{ event: KeyboardEvent; menu: 'category' | 'sort' }>();
}
