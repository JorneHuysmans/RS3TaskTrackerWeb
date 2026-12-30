import { routes } from '../../../app.routes';
import { sidebarLinks } from './sidebar.component';

describe('sidebarLinks', () => {
  it.each(sidebarLinks)('$path has a route', ({ path }) => {
    const routePaths = routes.map((route) => `/${route.path}`);
    expect(routePaths).toContain(path);
  });
});
