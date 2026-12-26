import { m } from 'motion/react';
import { fadeInUp } from '@/lib/motion';
import { defaultViewport } from '@/lib/motion';

export type StepItem = {
  title: string;
  desc: string;
};

type NumberedStepListProps = {
  steps: StepItem[];
  className?: string;
  animate?: boolean;
};

export const NumberedStepList = ({
  steps,
  animate = true,
}: NumberedStepListProps) => {
  return (
    <>
      {steps.map((step, i) => {
        const stepEl = (
          <div
            key={step.title}
            className="flex gap-6 py-7 border-b last:border-0"
          >
            <span className="text-5xl font-bold leading-none select-none text-primary">
              0{i + 1}
            </span>
            <div>
              <h3 className="font-semibold mb-1">{step.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {step.desc}
              </p>
            </div>
          </div>
        );

        if (animate) {
          return (
            <m.div
              key={step.title}
              initial="hidden"
              whileInView="visible"
              viewport={defaultViewport}
              custom={i + 1}
              variants={fadeInUp}
            >
              {stepEl}
            </m.div>
          );
        }

        return <div key={step.title}>{stepEl}</div>;
      })}
    </>
  );
};
