import { useEffect, useId, useState } from 'react';
import type React from 'react';
import { useDebouncedCallback } from 'use-debounce';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import { Heart, LocateFixed, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@components/ui/input-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@components/ui/select';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@components/ui/drawer';
import { Button } from '@components/ui/button';
import { useAppDispatch, useAppSelector } from '@api/hooks';
import { getAllEstablishmentTypes } from '@/api/establishmentType/establishmentType.actions';
import {
  RATING_OPTIONS,
  SORT_OPTIONS,
  type VenueSearch,
  type VenueSort,
  type VenueView,
} from '@hooks/useVenueSearch';
import { cn } from '@/lib/utils';

const ANY = 'any';
const NEARBY_NOTE =
  "Near me shows venues within 5 km, closest first. Type, rating and sort aren't available for it yet.";

type Option = { value: string; label: string };

type VenueFiltersProps = {
  search: VenueSearch;
  onChange: (
    changes: Partial<Omit<VenueSearch, 'page'>>,
    options?: { replace?: boolean }
  ) => void;
  onViewChange: (view: VenueView) => void;
  showResultsLabel: string;
};

const ToggleChip = ({
  pressed,
  onClick,
  icon,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  children: React.ReactNode;
}) => (
  <Button
    type="button"
    variant={pressed ? 'default' : 'outline'}
    aria-pressed={pressed}
    onClick={onClick}
    className="h-10"
  >
    {icon}
    {children}
  </Button>
);

const FilterSelect = ({
  label,
  value,
  options,
  onChange,
  disabled,
  id,
  className,
}: {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  disabled: boolean;
  id?: string;
  className?: string;
}) => (
  <Select value={value} onValueChange={onChange} disabled={disabled}>
    <SelectTrigger
      id={id}
      aria-label={id ? undefined : label}
      className={cn('h-10!', className)}
    >
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      {options.map(option => (
        <SelectItem key={option.value} value={option.value}>
          {option.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

const ChoiceGroup = ({
  label,
  value,
  options,
  onChange,
  disabled,
}: {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  disabled: boolean;
}) => {
  const labelId = useId();
  return (
    <div className="flex flex-col gap-3">
      <p id={labelId} className="text-sm font-semibold">
        {label}
      </p>
      <RadioGroupPrimitive.Root
        aria-labelledby={labelId}
        value={value}
        onValueChange={onChange}
        disabled={disabled}
        className="flex flex-wrap gap-2"
      >
        {options.map(option => (
          <RadioGroupPrimitive.Item
            key={option.value}
            value={option.value}
            className="h-10 border border-input px-4 text-sm outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground"
          >
            {option.label}
          </RadioGroupPrimitive.Item>
        ))}
      </RadioGroupPrimitive.Root>
    </div>
  );
};

const VenueFilters = ({
  search,
  onChange,
  onViewChange,
  showResultsLabel,
}: VenueFiltersProps) => {
  const dispatch = useAppDispatch();
  const { establishmentType: types, loading: typesLoading } = useAppSelector(
    state => state.establishmentType
  );
  const [query, setQuery] = useState(search.query);
  const nearby = search.view === 'nearby';

  useEffect(() => {
    if (types.length === 0 && !typesLoading)
      dispatch(getAllEstablishmentTypes());
  }, [dispatch, types.length, typesLoading]);

  useEffect(
    () =>
      setQuery(current =>
        current.trim() === search.query ? current : search.query
      ),
    [search.query]
  );

  const commitQuery = useDebouncedCallback(
    (value: string) => onChange({ query: value }, { replace: true }),
    400
  );

  const changeQuery = (value: string) => {
    setQuery(value);
    commitQuery(value);
  };

  const clearQuery = () => {
    setQuery('');
    commitQuery.cancel();
    onChange({ query: '' }, { replace: true });
  };

  const typeOptions: Option[] = [
    { value: ANY, label: 'Any type' },
    ...types.map(type => ({ value: String(type.id), label: type.name })),
  ];
  const ratingOptions: Option[] = [
    { value: ANY, label: 'Any rating' },
    ...RATING_OPTIONS.map(rating => ({
      value: String(Number(rating)),
      label: `${Number(rating).toFixed(1)}+ stars`,
    })),
  ];
  const sortOptions: Option[] = SORT_OPTIONS.map(({ value, label }) => ({
    value,
    label,
  }));

  const typeValue = search.typeId ? String(search.typeId) : ANY;
  const ratingValue = search.minRating ? String(search.minRating) : ANY;
  const changeType = (value: string) =>
    onChange({ typeId: value === ANY ? undefined : Number(value) });
  const changeRating = (value: string) =>
    onChange({ minRating: value === ANY ? undefined : Number(value) });
  const changeSort = (value: string) => onChange({ sort: value as VenueSort });

  const activeCount =
    Number(Boolean(search.typeId)) +
    Number(Boolean(search.minRating)) +
    Number(search.sort !== 'top');

  const nearMeChip = (
    <ToggleChip
      pressed={nearby}
      onClick={() => onViewChange(nearby ? 'all' : 'nearby')}
      icon={<LocateFixed aria-hidden="true" />}
    >
      Near me
    </ToggleChip>
  );
  const savedChip = (
    <ToggleChip
      pressed={search.view === 'favorites'}
      onClick={() =>
        onViewChange(search.view === 'favorites' ? 'all' : 'favorites')
      }
      icon={
        <Heart
          aria-hidden="true"
          className={cn(search.view === 'favorites' && 'fill-current')}
        />
      }
    >
      Saved
    </ToggleChip>
  );

  return (
    <div className="flex flex-col gap-3">
      <form
        role="search"
        onSubmit={event => {
          event.preventDefault();
          commitQuery.flush();
        }}
      >
        <label htmlFor="venue-search" className="sr-only">
          Search venues
        </label>
        <InputGroup className="h-11">
          <InputGroupAddon>
            <Search aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            id="venue-search"
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoComplete="off"
            placeholder="Search by name or address"
            value={query}
            onChange={event => changeQuery(event.target.value)}
            onKeyDown={event => {
              if (event.key === 'Escape' && query) {
                event.preventDefault();
                clearQuery();
              }
            }}
          />
          {query && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-sm"
                aria-label="Clear search"
                onClick={clearQuery}
              >
                <X />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
      </form>

      <div className="flex flex-wrap items-center gap-2 sm:hidden">
        <Drawer>
          <DrawerTrigger asChild>
            <Button type="button" variant="outline" className="h-10">
              <SlidersHorizontal aria-hidden="true" />
              Filters
              {activeCount > 0 && (
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {activeCount}
                  <span className="sr-only"> active</span>
                </span>
              )}
            </Button>
          </DrawerTrigger>
          <DrawerContent>
            <DrawerHeader className="flex-row items-center justify-between text-left!">
              <DrawerTitle>Filters</DrawerTitle>
              {activeCount > 0 && (
                <Button
                  type="button"
                  variant="link"
                  className="h-auto px-0"
                  onClick={() =>
                    onChange({
                      typeId: undefined,
                      minRating: undefined,
                      sort: 'top',
                    })
                  }
                >
                  Clear
                </Button>
              )}
            </DrawerHeader>
            <DrawerDescription className={cn('px-4', !nearby && 'sr-only')}>
              {nearby ? NEARBY_NOTE : 'Changes apply as you choose them.'}
            </DrawerDescription>
            <div className="flex flex-col gap-6 overflow-y-auto px-4 py-4">
              <ChoiceGroup
                label="Type"
                value={typeValue}
                options={typeOptions}
                onChange={changeType}
                disabled={nearby}
              />
              <ChoiceGroup
                label="Rating"
                value={ratingValue}
                options={ratingOptions}
                onChange={changeRating}
                disabled={nearby}
              />
              <ChoiceGroup
                label="Sort by"
                value={search.sort}
                options={sortOptions}
                onChange={changeSort}
                disabled={nearby}
              />
            </div>
            <DrawerFooter>
              <DrawerClose asChild>
                <Button className="h-11">{showResultsLabel}</Button>
              </DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        {nearMeChip}
        {savedChip}
      </div>

      <div className="hidden flex-wrap items-center gap-2 sm:flex">
        <FilterSelect
          label="Venue type"
          value={typeValue}
          options={typeOptions}
          onChange={changeType}
          disabled={nearby}
          className="min-w-32"
        />
        <FilterSelect
          label="Minimum rating"
          value={ratingValue}
          options={ratingOptions}
          onChange={changeRating}
          disabled={nearby}
          className="min-w-32"
        />
        {nearMeChip}
        {savedChip}
        <div className="ml-auto flex items-center gap-2">
          <label
            htmlFor="venue-sort"
            className={cn(
              'text-sm text-muted-foreground',
              nearby && 'opacity-50'
            )}
          >
            Sort
          </label>
          <FilterSelect
            id="venue-sort"
            label="Sort"
            value={search.sort}
            options={sortOptions}
            onChange={changeSort}
            disabled={nearby}
            className="min-w-40"
          />
        </div>
      </div>

      {nearby && <p className="text-sm text-muted-foreground">{NEARBY_NOTE}</p>}
    </div>
  );
};

export default VenueFilters;
