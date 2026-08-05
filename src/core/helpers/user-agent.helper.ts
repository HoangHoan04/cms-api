export interface ParsedUserAgent {
  browser: string;
  browserVersion: string;
  os: string;
  osVersion: string;
  deviceType: 'desktop' | 'mobile' | 'tablet' | 'unknown';
}

const UNKNOWN = 'Unknown';

function matchGroup(input: string, regex: RegExp, group = 1): string {
  const match = input.match(regex);
  return match?.[group]?.trim() || UNKNOWN;
}

export function parseUserAgent(userAgent: string): ParsedUserAgent {
  if (!userAgent) {
    return {
      browser: UNKNOWN,
      browserVersion: UNKNOWN,
      os: UNKNOWN,
      osVersion: UNKNOWN,
      deviceType: 'unknown',
    };
  }

  let deviceType: ParsedUserAgent['deviceType'] = 'desktop';
  if (/iPad|Tablet|PlayBook|Silk/i.test(userAgent)) {
    deviceType = 'tablet';
  } else if (/Mobile|Android|iPhone|iPod|IEMobile|Opera Mini/i.test(userAgent)) {
    deviceType = 'mobile';
  }

  let os = UNKNOWN;
  let osVersion = UNKNOWN;

  if (/Windows NT ([0-9.]+)/i.test(userAgent)) {
    os = 'Windows';
    osVersion = matchGroup(userAgent, /Windows NT ([0-9.]+)/i);
  } else if (/Mac OS X ([0-9_\.]+)/i.test(userAgent)) {
    os = 'MacOS';
    osVersion = matchGroup(userAgent, /Mac OS X ([0-9_\.]+)/i).replace(/_/g, '.');
  } else if (/Android ([0-9.]+)/i.test(userAgent)) {
    os = 'Android';
    osVersion = matchGroup(userAgent, /Android ([0-9.]+)/i);
  } else if (/iPhone OS ([0-9_]+)/i.test(userAgent)) {
    os = 'iOS';
    osVersion = matchGroup(userAgent, /iPhone OS ([0-9_]+)/i).replace(/_/g, '.');
  } else if (/iPad; CPU OS ([0-9_]+)/i.test(userAgent)) {
    os = 'iPadOS';
    osVersion = matchGroup(userAgent, /iPad; CPU OS ([0-9_]+)/i).replace(/_/g, '.');
  } else if (/Linux/i.test(userAgent)) {
    os = 'Linux';
  }

  let browser = UNKNOWN;
  let browserVersion = UNKNOWN;

  if (/Edg\/([0-9.]+)/i.test(userAgent)) {
    browser = 'Edge';
    browserVersion = matchGroup(userAgent, /Edg\/([0-9.]+)/i);
  } else if (/OPR\/([0-9.]+)/i.test(userAgent)) {
    browser = 'Opera';
    browserVersion = matchGroup(userAgent, /OPR\/([0-9.]+)/i);
  } else if (/Chrome\/([0-9.]+)/i.test(userAgent) && !/Edg\//i.test(userAgent)) {
    browser = 'Chrome';
    browserVersion = matchGroup(userAgent, /Chrome\/([0-9.]+)/i);
  } else if (/Version\/([0-9.]+).*Safari/i.test(userAgent)) {
    browser = 'Safari';
    browserVersion = matchGroup(userAgent, /Version\/([0-9.]+).*Safari/i);
  } else if (/Firefox\/([0-9.]+)/i.test(userAgent)) {
    browser = 'Firefox';
    browserVersion = matchGroup(userAgent, /Firefox\/([0-9.]+)/i);
  }

  return { browser, browserVersion, os, osVersion, deviceType };
}
