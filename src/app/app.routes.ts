import { Routes } from '@angular/router';
import { Layout } from './layout/layout';

export const routes: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        title: 'Dashboard | GreenLand',
        loadComponent: () =>
          import('./features/dashboard/dashboard').then((m) => m.Dashboard),
        data: {
          title: 'Dashboard',
          subtitle: 'Resumen general de la operación de contenedores',
        },
      },
      {
        path: 'contenedores',
        title: 'Contenedores | GreenLand',
        loadComponent: () =>
          import('./features/contenedores/pages/contenedores-list/contenedores-list').then(
            (m) => m.ContenedoresList,
          ),
        data: {
          title: 'Gestión de contenedores',
          subtitle: 'Administra el inventario de contenedores registrados',
        },
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
