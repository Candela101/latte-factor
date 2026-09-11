import { ChangeDetectionStrategy, Component, Type, computed, input } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { CategoryIconKey } from '../../../core/models/finance.model';
import {
  LucideCoffee,
  LucideUtensils,
  LucideTrainFront,
  LucideRepeat2,
  LucideHouse,
  LucideHeartPulse,
  LucideShoppingBag,
  LucideTags,
} from '@lucide/angular';
const ICON_COMPONENTS: Record<CategoryIconKey, Type<unknown>> = {
  coffee: LucideCoffee,
  food: LucideUtensils,
  transport: LucideTrainFront,
  subscriptions: LucideRepeat2,
  home: LucideHouse,
  health: LucideHeartPulse,
  shopping: LucideShoppingBag,
  other: LucideTags,
};
@Component({
  selector: 'app-category-icon',
  standalone: true,
  imports: [NgComponentOutlet],
  templateUrl: './category-icon.component.html',
  styleUrl: './category-icon.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CategoryIconComponent {
  readonly icon = input<CategoryIconKey>('other');
  protected readonly component = computed(() => ICON_COMPONENTS[this.icon()]);
}
