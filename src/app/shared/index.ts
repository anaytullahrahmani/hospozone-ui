/** Barrel: import once, get every shared building block. */
import { AvatarComponent } from './components/avatar.component';
import { StatusBadgeComponent } from './components/status-badge.component';
import { StatCardComponent } from './components/stat-card.component';
import { PaginationComponent } from './components/pagination.component';
import { EmptyStateComponent, SkeletonComponent } from './components/feedback.components';
import { ModalComponent } from './components/modal.component';
import { BarChartComponent, DonutChartComponent, LineChartComponent } from './components/charts.components';
import { DepartmentCardComponent, DoctorCardComponent, SectionHeaderComponent } from './components/public-cards.components';
import { PageHeaderComponent } from './components/page-header.component';
import { InrPipe, NiceDatePipe, Time12Pipe, TimeAgoPipe } from './pipes/format.pipes';

export const SHARED = [
  AvatarComponent, StatusBadgeComponent, StatCardComponent, PaginationComponent, EmptyStateComponent, SkeletonComponent,
  ModalComponent, BarChartComponent, LineChartComponent, DonutChartComponent, DepartmentCardComponent, DoctorCardComponent,
  SectionHeaderComponent, PageHeaderComponent, InrPipe, NiceDatePipe, Time12Pipe, TimeAgoPipe
] as const;

export * from './components/charts.components';
export * from './components/public-cards.components';
export * from './table-state';
