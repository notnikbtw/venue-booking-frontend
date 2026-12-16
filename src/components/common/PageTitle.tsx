import { SITE } from '@/config/site';

type PageTitleProps = {
  title?: string;
};

const PageTitle = ({ title }: PageTitleProps) => (
  <title>
    {title ? `${title} - ${SITE.name}` : `${SITE.name} - Book a table online`}
  </title>
);

export default PageTitle;
