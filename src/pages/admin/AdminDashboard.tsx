import LayoutPage from '@/layoutPage';
import { BarChartComponent } from '@components/common/charts/BarChart';
import type { ChartConfig } from '@components/ui/chart';
import {
  bookingsByTimeSlot,
  bookingsByWeekday,
  monthlyBookings,
  dailyBookings,
} from '@/fixtures/charts.fixture';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  TrendingUp,
  TrendingDown,
  Users,
  Calendar,
  DollarSign,
  Clock,
} from 'lucide-react';
import PageTitle from '@components/common/PageTitle';

const AdminDashboard = () => {
  const bookingsByTimeSlotConfig = {
    bookings: { label: 'Bookings', color: 'var(--chart-2)' },
  } satisfies ChartConfig;

  const bookingsByWeekdayConfig = {
    bookings: { label: 'Bookings', color: 'var(--chart-1)' },
    revenue: { label: 'Revenue', color: 'var(--chart-2)' },
  } satisfies ChartConfig;

  const monthlyBookingsConfig = {
    completed: { label: 'Completed', color: 'var(--chart-1)' },
    cancelled: { label: 'Cancelled', color: 'var(--chart-4)' },
    noShow: { label: 'No Show', color: 'var(--chart-3)' },
    pending: { label: 'Pending', color: 'var(--chart-5)' },
  } satisfies ChartConfig;

  const dailyBookingsConfig = {
    bookings: { label: 'Bookings', color: 'var(--chart-2)' },
  } satisfies ChartConfig;

  const totalBookingsToday = 145;
  const bookingGrowth = 12.5;
  const totalRevenue = 8750;
  const revenueGrowth = 8.2;
  const activeUsers = 1247;
  const userGrowth = -3.1;
  const avgBookingDuration = 87;

  return (
    <LayoutPage>
      <PageTitle title="Admin dashboard" />
      <div className="space-y-block">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Sample data. Live statistics aren't available yet.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Today's Bookings
              </CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalBookingsToday}</div>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <TrendingUp className="h-3 w-3 text-success" />
                <span className="text-success">+{bookingGrowth}%</span> from
                yesterday
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Today's Revenue
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${totalRevenue.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <TrendingUp className="h-3 w-3 text-success" />
                <span className="text-success">+{revenueGrowth}%</span> from
                yesterday
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Active Users
              </CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {activeUsers.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <TrendingDown className="h-3 w-3 text-destructive" />
                <span className="text-destructive">{userGrowth}%</span> from
                last week
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Avg. Duration
              </CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{avgBookingDuration} min</div>
              <p className="text-xs text-muted-foreground mt-1">
                Per booking session
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 md:grid-cols-2 *:min-w-0">
          <Card>
            <CardHeader>
              <CardTitle>Bookings by Time Slot</CardTitle>
              <CardDescription>
                Distribution of bookings throughout the day
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BarChartComponent
                data={bookingsByTimeSlot}
                config={bookingsByTimeSlotConfig}
                dataKeys={['bookings']}
                xAxisKey="time"
                xAxisFormat={value => value.slice(0, 5)}
                className="aspect-auto h-75 w-full"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Weekly Performance</CardTitle>
              <CardDescription>
                Bookings and revenue by day of week
              </CardDescription>
            </CardHeader>
            <CardContent>
              <BarChartComponent
                data={bookingsByWeekday}
                config={bookingsByWeekdayConfig}
                dataKeys={['bookings']}
                xAxisKey="day"
                xAxisFormat={value => value.slice(0, 3)}
                className="aspect-auto h-75 w-full"
              />
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Monthly Booking Status</CardTitle>
            <CardDescription>
              Breakdown of completed, cancelled, no-show, and pending bookings
            </CardDescription>
          </CardHeader>
          <CardContent>
            <BarChartComponent
              data={monthlyBookings}
              config={monthlyBookingsConfig}
              dataKeys={['completed', 'cancelled', 'noShow', 'pending']}
              xAxisKey="month"
              xAxisFormat={value => value.slice(0, 3)}
              className="h-100 w-full"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Last 30 Days Trend</CardTitle>
            <CardDescription>Daily bookings for the past month</CardDescription>
          </CardHeader>
          <CardContent>
            <BarChartComponent
              data={dailyBookings}
              config={dailyBookingsConfig}
              dataKeys={['bookings']}
              xAxisKey="day"
              className="aspect-auto h-75 w-full"
            />
          </CardContent>
        </Card>
      </div>
    </LayoutPage>
  );
};

export default AdminDashboard;
