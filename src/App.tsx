/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppProvider, useApp } from './context/AppContext.tsx';
import { AppShell } from './components/layout/AppShell.tsx';
import { ToastContainer } from './components/common/ToastContainer.tsx';
import { TeamLoginModal } from './features/authentication/TeamLoginModal.tsx';
import { HomePage } from './pages/Home/HomePage.tsx';
import { ImmersionPage } from './pages/Immersion/ImmersionPage.tsx';
import { SpeakBoothPage } from './pages/SpeakBooth/SpeakBoothPage.tsx';
import { GalleryPage } from './pages/Gallery/GalleryPage.tsx';
import { StreakArenaPage } from './pages/StreakArena/StreakArenaPage.tsx';
import { CircleMatchesPage } from './pages/CircleMatches/CircleMatchesPage.tsx';
import { AnnouncementsPage } from './pages/Announcements/AnnouncementsPage.tsx';
import { CommitteePage } from './pages/Committee/CommitteePage.tsx';
import { StartupLaunchPage } from './pages/StartupLaunch/StartupLaunchPage.tsx';
import { MindNutrientsPage } from './pages/MindNutrients/MindNutrientsPage.tsx';
import { ImpactPage } from './pages/Impact/ImpactPage.tsx';
import { MemberPortalPage } from './features/member-portal/MemberPortalPage.tsx';
import { AdminConsolePage } from './features/admin-console/AdminConsolePage.tsx';

function ActiveView() {
  const { activeSection } = useApp();

  switch (activeSection) {
    case 'home':
      return <HomePage />;
    case 'immersion':
      return <ImmersionPage />;
    case 'speak-booth':
      return <SpeakBoothPage />;
    case 'gallery':
      return <GalleryPage />;
    case 'streak-arena':
      return <StreakArenaPage />;
    case 'circle-matches':
      return <CircleMatchesPage />;
    case 'announcements':
      return <AnnouncementsPage />;
    case 'committee':
      return <CommitteePage />;
    case 'startup-launch':
      return <StartupLaunchPage />;
    case 'mind-nutrients':
      return <MindNutrientsPage />;
    case 'impact':
      return <ImpactPage />;
    case 'member-portal':
      return <MemberPortalPage />;
    case 'admin-console':
      return <AdminConsolePage />;
    default:
      return <HomePage />;
  }
}

export default function App() {
  return (
    <AppProvider>
      <AppShell>
        <ActiveView />
      </AppShell>
      <TeamLoginModal />
      <ToastContainer />
    </AppProvider>
  );
}
