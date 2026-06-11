import { createBrowserRouter } from 'react-router-dom'
import { LoginPage } from '../features/auth/LoginPage'
import { ProtectedRoute } from '../features/auth/ProtectedRoute'
import { Layout } from '../components/common/Layout'
import { DashboardPage } from '../features/dashboard/DashboardPage'
import { CampaignListPage } from '../features/campaigns/CampaignListPage'
import { CampaignCreatePage } from '../features/campaigns/CampaignCreatePage'
import { CampaignEditPage } from '../features/campaigns/CampaignEditPage'

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'campaigns', element: <CampaignListPage /> },
      { path: 'campaigns/new', element: <CampaignCreatePage /> },
      { path: 'campaigns/:id/edit', element: <CampaignEditPage /> },
    ],
  },
])
