import { Link } from 'react-router-dom';
import { m } from 'motion/react';
import LayoutPage from '@/layoutPage';
import { CarouselComponent } from '@components/common/CarouselComponent';
import { Button } from '@components/ui/button';
import { Separator } from '@components/ui/separator';
import {
  AUDIENCE,
  BOOKING_STEPS,
  CAROUSEL_IMAGES,
} from '@fixtures/mainPage.fixture';
import { SectionHeader } from '@components/common/SectionHeader';
import { NumberedStepList } from '@components/common/NumberedStepList';
import { TwoColumnSection } from '@components/common/TwoColumnSection';
import { MapCard } from '@components/common/MapCard';
import { AvatarShowcase } from '@components/common/AvatarShowcase';
import { CTASection } from '@components/common/CTASection';
import TopVenues from '@components/home/TopVenues';
import { defaultViewport, fadeInUp } from '@/lib/motion';
import PageTitle from '@components/common/PageTitle';

const FindVenueButton = () => (
  <Button size="lg" asChild>
    <Link to="/explore">Find a venue</Link>
  </Button>
);

const Reveal = ({ children }: { children: React.ReactNode }) => (
  <m.div
    initial="hidden"
    whileInView="visible"
    viewport={defaultViewport}
    variants={fadeInUp}
  >
    {children}
  </m.div>
);

const MainPage = () => {
  return (
    <LayoutPage>
      <PageTitle />
      <div className="flex flex-col gap-section">
        <section className="flex flex-col items-center gap-block pt-block text-center">
          <h1 className="max-w-[14ch] text-[clamp(3rem,7vw,6rem)] font-bold leading-[1] tracking-tight">
            Book a table tonight
          </h1>
          <p className="max-w-xl text-base text-muted-foreground md:text-lg">
            Find restaurants and cafés near you and book in under a minute.
          </p>
          <FindVenueButton />
        </section>

        <TopVenues />

        <div className="w-full overflow-hidden border">
          <CarouselComponent images={CAROUSEL_IMAGES} />
        </div>

        <Separator />

        <section>
          <TwoColumnSection
            left={
              <>
                <Reveal>
                  <SectionHeader
                    title="Three steps to your perfect table"
                    className="mb-block"
                  />
                </Reveal>
                <NumberedStepList steps={BOOKING_STEPS} />
              </>
            }
            right={<MapCard />}
          />
        </section>

        <Separator />

        <section className="flex flex-col gap-block">
          <Reveal>
            <SectionHeader title="Who it's for" />
          </Reveal>
          <ul className="grid gap-block sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCE.map(({ title, desc }) => (
              <li key={title} className="flex flex-col gap-3 border-t pt-stack">
                <h3 className="font-semibold">{title}</h3>
                <p className="text-muted-foreground leading-relaxed">{desc}</p>
              </li>
            ))}
          </ul>
        </section>

        <Separator />

        <section>
          <TwoColumnSection
            left={
              <Reveal>
                <SectionHeader
                  title="Your own avatar, made when you join"
                  className="mb-stack"
                />
                <p className="max-w-md text-base leading-relaxed text-muted-foreground">
                  Everyone gets a one-of-a-kind avatar the moment they sign up,
                  so your reviews are easy to recognise.
                </p>
              </Reveal>
            }
            right={
              <AvatarShowcase
                diceBear={{
                  style: 'thumbs',
                  count: 12,
                  seedPrefix: 'reservio-demo',
                }}
              />
            }
          />
        </section>

        <Separator />

        <CTASection
          title="Ready to find your next favourite place?"
          subtitle="Browse the map, book a table and keep track of the places you love."
          withGradient={false}
        >
          <FindVenueButton />
        </CTASection>
      </div>
    </LayoutPage>
  );
};

export default MainPage;
