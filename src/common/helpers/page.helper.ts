type TOperatorString = '=' | 'LIKE' | 'NOT LIKE';
type TOperatorNumber = '=' | '!=' | '<' | '>' | '>=' | '<=';
type TOperatorDate = '=' | '!=' | '<' | '>' | '>=' | '<=';
type TOperatorSelect = 'IN' | 'NOT IN';
type TOperatorBoolean = '=';

export class FilterItemString {
  type: 'TEXT' = 'TEXT';
  value: string = '';
  compare?: TOperatorString = 'LIKE';
}
export class FilterItemNumber {
  type: 'NUMBER' = 'NUMBER';
  value: number;
  compare?: TOperatorNumber = '=';
}
export class FilterItemDate {
  type: 'DATE' = 'DATE';
  value: Date;
  compare?: TOperatorDate = '=';
}
export class FilterItemBoolean {
  type: 'BOOLEAN' = 'BOOLEAN';
  value: boolean;
  compare?: TOperatorBoolean = '=';
}

export class FilterItemSelect {
  type: 'SELECT' = 'SELECT';
  value: any[] = [];
  compare?: TOperatorSelect = 'IN';
}
export type FilterItem =
  | FilterItemString
  | FilterItemNumber
  | FilterItemDate
  | FilterItemBoolean
  | FilterItemSelect;

export type FilterOption<T = any> = {
  [k in keyof T]?: FilterItem;
};

export type OrderOption<T> = {
  [k in keyof T]?: 'ASC' | 'DESC';
};

export class PageRequest {
  pageSize: number = 10;
  pageIndex: number = 1;
}

export class PageResponse<T = any> {
  data: T[];
  total: number;
  hasNext?: boolean;
  hasPrevious?: boolean;
  skip?: number;
  take?: number;
  page?: number;
  pageSize?: number;
  totalPage?: number;
}

export class SuccessResponse {
  message: string;
  data?: any;
}

export class DataSuccessResponse<T> {
  message: string;
  data: T;

  constructor(data: T) {
    this.data = data;
  }
}

export function transformKeys(obj: any): any {
  if (!obj) return obj;
  if (Array.isArray(obj)) {
    return obj.map(transformKeys);
  } else if (typeof obj === 'object' && obj !== null) {
    const newObj: any = {};
    for (const key in obj) {
      const value = obj[key];
      if (value instanceof Date) {
        newObj[key.startsWith('__') ? key.slice(2, key.length - 2) : key] =
          value;
        continue;
      }
      const newKey = key.startsWith('__') ? key.slice(2, key.length - 2) : key;
      newObj[newKey] = transformKeys(value);
    }
    return newObj;
  }
  return obj;
}

export function transformArrObj<T>(arr: T[]): T[] {
  return arr.map((item) => {
    if (typeof item === 'object' && item !== null) {
      return transformKeys(item);
    }
    return item;
  });
}
