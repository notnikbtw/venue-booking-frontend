import { SCHEDULE_DAYS, type ScheduleType } from '@/types/schedule';
import { cn } from '@/lib/utils';

const WEEK = [...SCHEDULE_DAYS.slice(1), SCHEDULE_DAYS[0]];
const dayName = (day: string) => day[0] + day.slice(1).toLowerCase();

const OpeningHours = ({ schedules }: { schedules: ScheduleType[] }) => {
  const today = SCHEDULE_DAYS[new Date().getDay()];

  return (
    <dl className="grid max-w-sm grid-cols-[auto_1fr] gap-x-8 gap-y-2 text-sm">
      {WEEK.map(day => {
        const schedule = schedules.find(s => s.day === day);
        const isToday = day === today;
        return (
          <div key={day} className={cn('contents', isToday && 'font-semibold')}>
            <dt>
              {dayName(day)}
              {isToday && <span className="sr-only"> (today)</span>}
            </dt>
            <dd
              className={cn(
                'tabular-nums',
                !schedule && 'text-muted-foreground'
              )}
            >
              {schedule
                ? `${schedule.openTime.slice(0, 5)} – ${schedule.closeTime.slice(0, 5)}`
                : 'Closed'}
            </dd>
          </div>
        );
      })}
    </dl>
  );
};

export default OpeningHours;
