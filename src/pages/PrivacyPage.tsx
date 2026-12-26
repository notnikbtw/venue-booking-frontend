import { m } from 'motion/react';
import { Mail } from 'lucide-react';
import LayoutPage from '@/layoutPage';
import { SectionHeader } from '@components/common/SectionHeader';
import { IconCard } from '@components/common/IconCard';
import { Button } from '@components/ui/button';
import { Separator } from '@components/ui/separator';
import { fadeInUp } from '@/lib/motion';
import { SITE, supportMailto } from '@/config/site';
import {
  PRIVACY_INTRO,
  PRIVACY_LAST_UPDATED,
  PRIVACY_SECTIONS,
} from '@fixtures/privacy.fixture';
import PageTitle from '@components/common/PageTitle';

const lastUpdated = new Date(PRIVACY_LAST_UPDATED).toLocaleDateString('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

const PrivacyPage = () => {
  return (
    <LayoutPage>
      <PageTitle title="Privacy policy" />
      <div className="flex w-full max-w-3xl flex-col gap-section">
        <m.header
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          className="flex flex-col"
        >
          <SectionHeader as="h1" title="Privacy policy" />
          <p className="text-muted-foreground leading-relaxed mt-4 text-base md:text-lg">
            {PRIVACY_INTRO}
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            Last updated{' '}
            <time dateTime={PRIVACY_LAST_UPDATED}>{lastUpdated}</time>
          </p>
        </m.header>

        <Separator />

        <div className="flex flex-col">
          <article className="flex flex-col gap-section">
            {PRIVACY_SECTIONS.map(({ id, title, paragraphs, items }) => (
              <section key={id} id={id} className="scroll-mt-24">
                <h2 className="text-xl md:text-2xl font-bold mb-stack">
                  {title}
                </h2>
                <div className="space-y-4 text-muted-foreground leading-relaxed">
                  {paragraphs.map(paragraph => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
                {items && (
                  <dl className="mt-stack border divide-y">
                    {items.map(({ term, description }) => (
                      <div
                        key={term}
                        className="grid gap-1 px-6 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6"
                      >
                        <dt className="font-medium">{term}</dt>
                        <dd className="text-muted-foreground leading-relaxed">
                          {description}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </section>
            ))}

            <IconCard
              icon={Mail}
              title="Questions about your data?"
              description={`Email us and we'll answer within ${SITE.supportResponseTime}. This is also how to ask for a copy of your data or for your account to be deleted.`}
            >
              <Button asChild className="self-start">
                <a href={supportMailto('Privacy request')}>
                  <Mail />
                  {SITE.supportEmail}
                </a>
              </Button>
            </IconCard>
          </article>
        </div>
      </div>
    </LayoutPage>
  );
};

export default PrivacyPage;
