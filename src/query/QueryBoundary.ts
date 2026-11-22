import type { Element, KeyedMatchProps } from 'solid-js';
import { createComponent, Match, Switch } from 'solid-js';

import { ignoreRecordedFailure } from '../shared/ignoreRecordedFailure.js';
import type { AppQueryResult } from './appQuery.js';

export interface QueryBoundaryProps<TData> {
  query: AppQueryResult<TData>;
  loadingFallback?: Element;
  errorFallback?: (error: Error, retry: () => void) => Element;
  children: (data: TData) => Element;
}

const createBranch = <TValue>(
  when: () => TValue | undefined,
  render: (value: NonNullable<TValue>) => Element,
): Element =>
  createComponent<KeyedMatchProps<TValue, typeof render>>(Match, {
    get when() {
      return when();
    },
    keyed: true,
    children: render,
  });

export const QueryBoundary = <TData>(props: QueryBoundaryProps<TData>): Element => {
  const retry = (): void => {
    props.query.refetch().catch(ignoreRecordedFailure);
  };

  return createComponent(Switch, {
    get children() {
      return [
        createBranch(
          () => (props.query.isLoading ? true : undefined),
          () => props.loadingFallback,
        ),
        createBranch(
          () => (props.query.isError ? props.query.error : undefined),
          (error) => props.errorFallback?.(error, retry),
        ),
        createBranch(
          () => (props.query.isSuccess && props.query.data !== undefined ? { value: props.query.data } : undefined),
          ({ value }) => props.children(value),
        ),
      ];
    },
  });
};
