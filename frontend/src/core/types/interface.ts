export interface IQueryOptions {
  enabled?: boolean;
  staleTime?: number;
  refetchInterval?: number | false;
  refetchIntervalInBackground?: boolean;
  refetchOnWindowFocus?: boolean;
  keepPreviousData?: boolean;
  placeholderData?: any;
}

export interface IApiResponse<TData> {
  messageList: string[] | string | null;
  data: TData;
  pagination: {
    pageNo: number;
    pageSize: number;
    totalCount: number;
    totalPage: number;
  };
}
