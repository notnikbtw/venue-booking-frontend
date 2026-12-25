import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const OwnerBackLink = () => (
  <Link
    to="/owner"
    className="inline-flex items-center gap-2 self-start text-sm text-muted-foreground hover:text-foreground"
  >
    <ArrowLeft className="size-4" aria-hidden="true" />
    My venues
  </Link>
);

export default OwnerBackLink;
