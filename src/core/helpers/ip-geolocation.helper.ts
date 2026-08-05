import axios from 'axios';
import { isPrivateOrLocalIp, normalizeIp } from './request.helper';

export interface IpGeolocation {
  ipAddress: string;
  country?: string;
  countryCode?: string;
  region?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  timezone?: string;
  isp?: string;
  loginLocation?: string;
}

function buildLoginLocation(data: {
  city?: string;
  region?: string;
  country?: string;
}): string | undefined {
  const parts = [data.city, data.region, data.country].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : undefined;
}

export async function resolveIpGeolocation(ip: string): Promise<IpGeolocation> {
  const ipAddress = normalizeIp(ip);
  const base: IpGeolocation = { ipAddress };

  if (!ipAddress || isPrivateOrLocalIp(ipAddress)) {
    return {
      ...base,
      loginLocation: 'Máy cục bộ / Mạng nội bộ',
      country: 'Local',
      city: ipAddress || 'localhost',
    };
  }

  try {
    const { data } = await axios.get(
      `http://ip-api.com/json/${encodeURIComponent(ipAddress)}`,
      {
        params: {
          fields:
            'status,message,country,countryCode,regionName,city,lat,lon,timezone,isp,query',
        },
        timeout: 5000,
      },
    );

    if (data?.status !== 'success') {
      return base;
    }

    const geo = {
      ipAddress: data.query || ipAddress,
      country: data.country,
      countryCode: data.countryCode,
      region: data.regionName,
      city: data.city,
      latitude: typeof data.lat === 'number' ? data.lat : undefined,
      longitude: typeof data.lon === 'number' ? data.lon : undefined,
      timezone: data.timezone,
      isp: data.isp,
    };

    return {
      ...geo,
      loginLocation: buildLoginLocation(geo),
    };
  } catch {
    return base;
  }
}
