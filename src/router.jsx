import { createBrowserRouter } from 'react-router'
import { HomeRedirect } from '@/components/auth/HomeRedirect'
import { RequireAuth } from '@/components/auth/RequireAuth'
import { AuthLayout } from '@/components/layout/AuthLayout/AuthLayout'
import { AppLayout } from '@/components/layout/AppLayout/AppLayout'
import { ROLES } from '@/data/constants'
import { LoginPage } from '@/pages/auth/LoginPage/LoginPage'
import { NotFoundPage, RouteErrorPage } from '@/pages/NotFoundPage/NotFoundPage'
import { lazyPage } from '@/utils/lazyPage'

const RegisterPage = lazyPage(() => import('@/pages/auth/RegisterPage/RegisterPage'), 'RegisterPage')
const ExplorePage = lazyPage(() => import('@/pages/explore/ExplorePage/ExplorePage'), 'ExplorePage')
const ListingDetailPage = lazyPage(() => import('@/pages/explore/ListingDetailPage/ListingDetailPage'), 'ListingDetailPage')
const ProfilePage = lazyPage(() => import('@/pages/profile/ProfilePage/ProfilePage'), 'ProfilePage')
const EditProfilePage = lazyPage(() => import('@/pages/profile/EditProfilePage/EditProfilePage'), 'EditProfilePage')
const PublishPage = lazyPage(() => import('@/pages/publish/PublishPage/PublishPage'), 'PublishPage')
const AlbumPage = lazyPage(() => import('@/pages/album/AlbumPage/AlbumPage'), 'AlbumPage')
const CatalogPage = lazyPage(() => import('@/pages/album/CatalogPage/CatalogPage'), 'CatalogPage')
const ValuationPage = lazyPage(() => import('@/pages/album/ValuationPage/ValuationPage'), 'ValuationPage')
const MatchesPage = lazyPage(() => import('@/pages/matches/MatchesPage/MatchesPage'), 'MatchesPage')
const ChatsPage = lazyPage(() => import('@/pages/chats/ChatsPage/ChatsPage'), 'ChatsPage')
const AdminDashboardPage = lazyPage(() => import('@/pages/admin/AdminDashboardPage/AdminDashboardPage'), 'AdminDashboardPage')
const AdminUsersPage = lazyPage(() => import('@/pages/admin/AdminUsersPage/AdminUsersPage'), 'AdminUsersPage')
const ModerationPage = lazyPage(() => import('@/pages/admin/ModerationPage/ModerationPage'), 'ModerationPage')
const CatalogAdminPage = lazyPage(() => import('@/pages/admin/CatalogAdminPage/CatalogAdminPage'), 'CatalogAdminPage')
const UiKitPage = lazyPage(() => import('@/pages/UiKitPage/UiKitPage'), 'UiKitPage')

export const router = createBrowserRouter([
  {
    element: <AuthLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'registro', element: <RegisterPage /> },
    ],
  },
  {
    path: '/',
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomeRedirect /> },
      { path: 'explorar', element: <ExplorePage /> },
      { path: 'explorar/:listingId', element: <ListingDetailPage /> },
      { path: 'usuarios/:userId', element: <ProfilePage /> },
      { path: 'ui-kit', element: <UiKitPage /> },
      {
        element: <RequireAuth />,
        children: [
          { path: 'publicar', element: <PublishPage /> },
          { path: 'album', element: <AlbumPage /> },
          { path: 'album/catalogo', element: <CatalogPage /> },
          { path: 'album/valuacion', element: <ValuationPage /> },
          { path: 'coincidencias', element: <MatchesPage /> },
          { path: 'chats/:conversationId?', element: <ChatsPage /> },
          { path: 'perfil', element: <ProfilePage /> },
          { path: 'perfil/editar', element: <EditProfilePage /> },
        ],
      },
      {
        path: 'admin',
        element: <RequireAuth roles={[ROLES.ADMIN]} />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'usuarios', element: <AdminUsersPage /> },
          { path: 'moderacion', element: <ModerationPage /> },
          { path: 'catalogo', element: <CatalogAdminPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
