import moment from 'moment';
import * as QRCode from 'qrcode';
import { Between, LessThanOrEqual, MoreThanOrEqual, Raw } from 'typeorm';
import { RoleGroup } from '~/common/enums/permission.enum';
import { Action, TreeNode } from '~/modules/role/role.service';

class CoreHelper {
  parseDateVN(dateStr: string) {
    if (dateStr.length !== 10) return;
    const [day, month, year] = dateStr.split('/');
    return new Date(+year, +month - 1, +day);
  }

  findDuplicates(arr: any[], key: string): string[] {
    const seen: { [key: string]: boolean } = {};
    const duplicates: string[] = [];
    let array = [];
    array = arr;
    for (const prop of array) {
      if (seen[prop[key]]) {
        if (!duplicates.includes(prop[key])) {
          duplicates.push(prop[key]);
        }
      } else {
        seen[prop[key]] = true;
      }
    }
    return duplicates;
  }

  public convertObjToArray(obj: any) {
    const arr = [];
    for (const key in obj) {
      const value = obj[key];
      arr.push(value);
    }
    return arr;
  }

  normalizePhoneNumber(phone: string): string {
    if (phone.startsWith('0')) {
      return '84' + phone.slice(1);
    }
    if (phone.startsWith('84')) {
      return phone;
    }
    if (phone.startsWith('+84')) {
      return phone;
    }
    return '84' + phone;
  }

  normalizePhoneNumberPrefix0(phone: string): string {
    if (phone.startsWith('+84')) {
      return '0' + phone.slice(3);
    } else {
      return phone;
    }
  }

  formatNumber(number: number): string {
    return number < 10 ? `0${number}` : `${number}`;
  }

  public newDateTZ() {
    const d = new Date();
    const offset = 7;
    const utc = d.getTime() + d.getTimezoneOffset() * 60000;
    const nd = new Date(utc + 3600000 * offset);
    return nd;
  }

  convertUTC7ToUTC(date: Date): Date {
    const UTC_OFFSET_MS = 7 * 60 * 60 * 1000;
    return new Date(date.getTime() - UTC_OFFSET_MS);
  }

  selectDistinct(arr: any[], field: string) {
    if (!arr?.length) return [];
    const set = new Set<string>();
    for (const item of arr) if (item[field]) set.add(item[field]);
    return [...set];
  }

  getFilterBetweenDateArrange(whereCon: any, field: string, dates?: Date[]) {
    if (dates && dates.length > 0) {
      const ds = new Date(new Date(dates[0]).setHours(0, 0, 0, 0));
      const dsStr = moment(ds).format('YYYY-MM-DD HH:mm:ss');
      const de = new Date(new Date(dates[1]).setHours(23, 59, 59, 99));
      const deStr = moment(de).format('YYYY-MM-DD HH:mm:ss');

      whereCon[field] = Raw(
        (alias) => `(${alias}) BETWEEN ("${dsStr}") AND ("${deStr}")`,
      );
    }
  }

  getFirstDay(date: Date | string): Date {
    return new Date(new Date(date).setHours(0, 0, 0, 0));
  }

  getLastDay(date: Date | string): Date {
    return new Date(new Date(date).setHours(23, 59, 59, 999));
  }

  getDateRangeFilter(fromDate?: Date | string, toDate?: Date | string) {
    if (fromDate && toDate) {
      return Between(this.getFirstDay(fromDate), this.getLastDay(toDate));
    }
    if (fromDate) {
      return MoreThanOrEqual(this.getFirstDay(fromDate));
    }
    if (toDate) {
      return LessThanOrEqual(this.getLastDay(toDate));
    }
    return undefined;
  }

  getLastDayOfMonth(date: Date) {
    date = new Date(date);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const lastDay = new Date(year, month, 0, 23, 59, 59, 99);
    return lastDay;
  }

  groupBy<T>(items: T[], keyGetter: (item: T) => string): Record<string, T> {
    return items.reduce(
      (acc, item) => {
        const key = keyGetter(item);
        acc[key] = item;
        return acc;
      },
      {} as Record<string, T>,
    );
  }

  async genQRCodeBase64(data: any): Promise<string> {
    try {
      const base64 = await QRCode.toDataURL(JSON.stringify(data), {
        errorCorrectionLevel: 'L',
        type: 'image/png',
        margin: 2,
        scale: 2,
        width: 150,
        color: {
          dark: '#000000',
          light: '#FFFFFF',
        },
      });
      return base64;
    } catch (err) {
      throw new Error('QR Code generation failed ' + err);
    }
  }

  toDict(arr: any[], key = 'id') {
    const dict = {};
    for (const item of arr) {
      dict[item[key]] = item;
    }
    return dict;
  }

  getPrevDay(date: Date): Date {
    const millisecondInDay = 86400000;
    const prevDate = date.getTime() - millisecondInDay;
    return this.getFirstDay(new Date(prevDate));
  }

  formatMoneyVND(money: string | number) {
    if (!!money || money === 0) {
      if (money && money.toString().length > 0) {
        const moneyNumber =
          typeof money === 'string' ? parseFloat(money) : money;
        return Math.round(moneyNumber).toLocaleString('vi-VN') + ' VNĐ';
      } else {
        return money + ' VNĐ';
      }
    } else {
      return '0 VNĐ';
    }
  }

  formatVietNameseDateTime(date: Date): string {
    return moment(date).locale('vi').format('DD/MM/YYYY HH:mm');
  }

  getDayLabel(day: number): string {
    const map: Record<number, string> = {
      1: 'Thứ 2',
      2: 'Thứ 3',
      3: 'Thứ 4',
      4: 'Thứ 5',
      5: 'Thứ 6',
      6: 'Thứ 7',
      7: 'Chủ nhật',
    };
    return map[+day || 0] ?? `Thứ ${day}`;
  }

  convertToTreeNodes(isGetDetail: boolean = true): {
    treeNode: TreeNode[];
    lstAllKey: string[];
  } {
    const roleGroups = structuredClone(RoleGroup);
    const result: TreeNode[] = [];
    const lstAllKey = [];

    Object.keys(roleGroups).forEach((groupKey) => {
      const group = roleGroups[groupKey];
      const groupNode: TreeNode = {
        title: group?.name,
        code: group.code,
        key: `${group.code}`,
        children: [],
        expanded: true,
        lstCode: [`${group.code}`],
      };
      lstAllKey.push(groupNode.key);

      group.children.forEach((child, index) => {
        const childNode: TreeNode = {
          title: child.name,
          key: `${group.code}_${child.code}`,
          children: [],
          expanded: false,
        };
        lstAllKey.push(childNode.key);
        if (isGetDetail) {
          childNode.pathWebs = child.pathWebs as string[];
        }
        groupNode.lstCode.push(childNode.key);

        Object.keys(child).forEach((actionKey) => {
          if (
            typeof child[actionKey] === 'object' &&
            !Array.isArray(child[actionKey])
          ) {
            const action = child[actionKey] as Action;
            const childrenAction: any = {
              title: action.name,
              key: `${childNode.key}_${action.code}`,
              code: action.code,
              isLeaf: true,
              checked: action.value,
              selected: action.value,
            };
            lstAllKey.push(childrenAction.key);
            if (isGetDetail) {
              childrenAction.pathApis = action.pathApis?.map((pathApi) => {
                if (!pathApi.controllerChild?.includes('*')) {
                  pathApi.controllerChild =
                    child.controller +
                    (pathApi.controllerChild
                      ? `/${pathApi.controllerChild}`
                      : '');
                }
                return pathApi;
              });
              childrenAction.pathWebs = child.pathWebs as string[];
            }
            childNode.children?.push(childrenAction);
            groupNode.lstCode.push(`${childNode.key}_${action.code}`);
          }
        });

        if (childNode.children.length > 0) {
          groupNode.children?.push(childNode);
        }
      });

      if (groupNode.children.length > 0) {
        result.push(groupNode);
      }
    });

    return { treeNode: result, lstAllKey };
  }

  getListRole(lstRole: TreeNode[], lstEnumRole: any[]) {
    for (let role of lstRole) {
      const dataRole = role?.[0] || role;
      if (dataRole?.children?.length) {
        this.getListRole(dataRole.children, lstEnumRole);
      } else if (dataRole.isLeaf) {
        lstEnumRole.push({
          ...dataRole,
        });
      }
    }
    return lstEnumRole;
  }
}

export const coreHelper = new CoreHelper();
