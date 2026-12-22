import { useSearchParams } from 'react-router-dom';
import LayoutPage from '@/layoutPage';
import { useAppSelector } from '@api/hooks';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@components/ui/tabs';
import { Skeleton } from '@components/ui/skeleton';
import PageTitle from '@components/common/PageTitle';
import MyBookings from '@components/settings/MyBookings';
import ProfileSettings from '@components/settings/ProfileSettings';

type Tab = 'bookings' | 'profile';

const SettingsPage = () => {
  const { user } = useAppSelector(state => state.users);
  const [searchParams, setSearchParams] = useSearchParams();
  const tab: Tab =
    searchParams.get('tab') === 'bookings' ? 'bookings' : 'profile';

  return (
    <LayoutPage>
      <PageTitle title={tab === 'bookings' ? 'My bookings' : 'Settings'} />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-block">
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>

        <Tabs
          value={tab}
          onValueChange={value =>
            setSearchParams({ tab: value }, { replace: true })
          }
          className="gap-8"
        >
          <TabsList variant="line" className="w-full justify-start border-b">
            <TabsTrigger value="bookings" className="flex-none px-4">
              Bookings
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex-none px-4">
              Profile
            </TabsTrigger>
          </TabsList>

          <TabsContent value="bookings">
            <MyBookings />
          </TabsContent>
          <TabsContent value="profile">
            {user ? (
              <ProfileSettings user={user} />
            ) : (
              <div
                role="status"
                aria-label="Loading your profile"
                className="flex flex-col gap-6"
              >
                <Skeleton className="size-20 rounded-full" />
                <Skeleton className="h-10 w-full max-w-md" />
                <Skeleton className="h-10 w-full max-w-md" />
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </LayoutPage>
  );
};

export default SettingsPage;
