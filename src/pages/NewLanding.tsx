import { useAuth } from '../contexts/AuthContext';
import {
  LandingNav,
  LandingHero,
  LandingFlipCards,
  LandingTools,
  LandingVideo,
  LandingCta,
  LandingFooter,
} from '../components/landing';

export default function NewLanding() {
  const { user } = useAuth();

  return (
    <div className="inter min-h-screen bg-[#0D0B14] text-gray-200">
      <LandingNav user={user} />
      <main>
        <LandingHero user={user} />
        <LandingFlipCards />
        <LandingTools />
        <LandingVideo />
        <LandingCta user={user} />
      </main>
      <LandingFooter />
    </div>
  );
}
