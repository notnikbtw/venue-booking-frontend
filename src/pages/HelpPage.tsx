import { m } from 'motion/react';
import {
  Bug,
  Building2,
  Clock,
  HelpCircle,
  Mail,
  MessageSquareHeart,
} from 'lucide-react';
import LayoutPage from '@/layoutPage';
import { SectionHeader } from '@components/common/SectionHeader';
import { IconCard } from '@components/common/IconCard';
import { Button } from '@components/ui/button';
import { Separator } from '@components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@components/ui/tabs';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@components/ui/accordion';
import { defaultViewport, fadeInUp } from '@/lib/motion';
import { SITE, supportMailto } from '@/config/site';
import { FAQ } from '@fixtures/help.fixture';
import PageTitle from '@components/common/PageTitle';

const JUMP_LINKS = [
  { href: '#faq', label: 'FAQ', icon: HelpCircle },
  { href: '#owners', label: 'Venue owners', icon: Building2 },
  { href: '#feedback', label: 'Feedback', icon: MessageSquareHeart },
];

const CONTACT_ROWS = [
  {
    icon: Mail,
    label: 'Email',
    value: SITE.supportEmail,
    href: supportMailto(`${SITE.name} support`),
  },
  {
    icon: Clock,
    label: 'Response time',
    value: `Usually within ${SITE.supportResponseTime}`,
  },
  {
    icon: Bug,
    label: 'Bug reports',
    value: 'GitHub Issues',
    href: SITE.issuesUrl,
    external: true,
  },
];

const linkClass =
  'font-medium text-(--fourth-color) underline-offset-4 hover:underline';

const HelpPage = () => {
  return (
    <LayoutPage>
      <PageTitle title="Help & contact" />
      <div className="flex flex-col gap-section">
        <section className="grid gap-block lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-center">
          <div>
            <m.div initial="hidden" animate="visible" variants={fadeInUp}>
              <SectionHeader
                as="h1"
                label="Help center"
                title="How can we"
                highlight="help you?"
              />
            </m.div>
            <m.p
              initial="hidden"
              animate="visible"
              custom={1}
              variants={fadeInUp}
              className="text-muted-foreground leading-relaxed mt-4 mb-block max-w-xl text-base md:text-lg"
            >
              Answers to common questions about booking, your account and
              listing a venue. Can't find what you need? Our team is one email
              away.
            </m.p>
            <m.nav
              initial="hidden"
              animate="visible"
              custom={2}
              variants={fadeInUp}
              aria-label="On this page"
              className="flex flex-wrap gap-3"
            >
              {JUMP_LINKS.map(({ href, label, icon: Icon }) => (
                <Button key={href} variant="secondary" asChild>
                  <a href={href}>
                    <Icon />
                    {label}
                  </a>
                </Button>
              ))}
            </m.nav>
          </div>

          <m.aside
            initial="hidden"
            animate="visible"
            custom={3}
            variants={fadeInUp}
            aria-label="Contact details"
            className="border bg-card divide-y"
          >
            <p className="px-6 py-4 text-xs tracking-[0.2em] uppercase text-muted-foreground">
              Contact us
            </p>
            {CONTACT_ROWS.map(
              ({ icon: Icon, label, value, href, external }) => (
                <div key={label} className="flex items-start gap-4 px-6 py-4">
                  <Icon className="mt-0.5 size-5 shrink-0 text-(--fourth-color)" />
                  <div className="min-w-0 text-sm">
                    <p className="text-muted-foreground">{label}</p>
                    {href ? (
                      <a
                        href={href}
                        className={`${linkClass} break-all`}
                        {...(external && {
                          target: '_blank',
                          rel: 'noreferrer',
                        })}
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="font-medium">{value}</p>
                    )}
                  </div>
                </div>
              )
            )}
          </m.aside>
        </section>

        <Separator />

        <section
          id="faq"
          className="grid gap-block scroll-mt-20 lg:grid-cols-3"
        >
          <m.div
            initial="hidden"
            whileInView="visible"
            viewport={defaultViewport}
            variants={fadeInUp}
            className="lg:sticky lg:top-24 lg:self-start"
          >
            <SectionHeader
              label="Questions"
              title="Frequently asked"
              highlight="questions"
            />
            <p className="text-muted-foreground leading-relaxed mt-4 text-sm">
              Didn't find your answer?{' '}
              <a href={supportMailto('Question')} className={linkClass}>
                Email us
              </a>{' '}
              and we'll get back to you.
            </p>
          </m.div>

          <Tabs defaultValue={FAQ[0].id} className="lg:col-span-2">
            <TabsList className="mb-4 w-full sm:w-fit">
              {FAQ.map(({ id, label, icon: Icon }) => (
                <TabsTrigger key={id} value={id} className="px-3">
                  <Icon className="max-sm:hidden" />
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
            {FAQ.map(({ id, items }) => (
              <TabsContent key={id} value={id}>
                <Accordion
                  type="single"
                  collapsible
                  defaultValue={`${id}-0`}
                  className="border px-6"
                >
                  {items.map(({ question, answer }, index) => (
                    <AccordionItem key={question} value={`${id}-${index}`}>
                      <AccordionTrigger className="text-base">
                        {question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground leading-relaxed">
                        {answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </TabsContent>
            ))}
          </Tabs>
        </section>

        <Separator />

        <m.section
          initial="hidden"
          whileInView="visible"
          viewport={defaultViewport}
          variants={fadeInUp}
        >
          <div className="mb-block">
            <SectionHeader
              label="Get involved"
              title="Work with us, or"
              highlight="tell us what to fix"
            />
          </div>
          <div className="grid gap-stack md:grid-cols-2">
            <IconCard
              icon={Building2}
              title="For venue owners"
              description={`Want to list your venue on ${SITE.name}? Tell us its name and address, and we'll set up an owner account so you can manage it from the owner dashboard.`}
              className="scroll-mt-20"
              id="owners"
            >
              <Button asChild>
                <a href={supportMailto('Owner account request')}>
                  <Mail />
                  Request an owner account
                </a>
              </Button>
            </IconCard>
            <IconCard
              icon={MessageSquareHeart}
              title="Ideas and bug reports"
              description={`${SITE.name} is a work in progress. Feedback helps decide what gets built next, and bug reports help us fix things faster.`}
              className="scroll-mt-20"
              id="feedback"
            >
              <div className="flex flex-wrap gap-3">
                <Button asChild>
                  <a href={supportMailto('Feedback')}>
                    <MessageSquareHeart />
                    Send feedback
                  </a>
                </Button>
                <Button variant="secondary" asChild>
                  <a href={SITE.issuesUrl} target="_blank" rel="noreferrer">
                    <Bug />
                    Report on GitHub
                  </a>
                </Button>
              </div>
            </IconCard>
          </div>
        </m.section>
      </div>
    </LayoutPage>
  );
};

export default HelpPage;
